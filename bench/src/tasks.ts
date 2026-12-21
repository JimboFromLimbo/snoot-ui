/**
 * The tasks: everyday UI requests written the way a person asks, never naming a class. Each one
 * is graded by assertions on the markup it returns; the generic checks in grade.ts run on all.
 *
 * Add tasks freely, but never edit an existing one's prompt or checks: results are compared
 * across runs by task id, so change the id (e.g. `confirm-dialog@2`) when the task changes.
 *
 * Tasks are split in two. Improve the library against `dev`; `holdout` is only for checking that
 * a gain is real. Do not read holdout failures and then tune docs or names to fix them: once you
 * have, that task measures nothing, so move it to `dev` and write a new one.
 */
import { scripts } from "./grade.ts";

type Check = { name: string; pass: (doc: Document) => boolean };
export type Task = {
  id: string;
  split: "dev" | "holdout";
  prompt: string;
  /** Existing markup to change, appended to the prompt. Returning it untouched must not pass. */
  start?: string;
  checks: Check[];
};

/** What the model is sent. */
export const promptOf = (task: Task) =>
  task.start ? `${task.prompt}\n\n\`\`\`html\n${task.start.trim()}\n\`\`\`` : task.prompt;

const $ = (doc: Document | Element, sel: string) => doc.querySelector(sel);
const $$ = (doc: Document | Element, sel: string) => [...doc.querySelectorAll(sel)];
const has = (name: string, sel: string): Check => ({ name, pass: (doc) => !!$(doc, sel) });
const count = (name: string, sel: string, n: number): Check => ({
  name,
  pass: (doc) => $$(doc, sel).length === n,
});
/** Every listed attribute on matching elements points at an element that exists. */
const resolves = (el: Element | null, attr: string) => {
  const id = el?.getAttribute(attr);
  return !!id && !!el?.ownerDocument.getElementById(id);
};
const noScript: Check = { name: "no JavaScript", pass: (doc) => !scripts(doc).trim() };
const callsEnhance: Check = {
  name: "imports and calls enhance() from @snootui/core",
  pass: (doc) => /@snootui\/core/.test(scripts(doc)) && /\benhance\s*\(/.test(scripts(doc)),
};
const textOf = (el: Element | null | undefined) => el?.textContent?.trim() ?? "";
/** The element an IDREF attribute points at. */
const target = (el: Element | null | undefined, attr: string) =>
  el?.ownerDocument.getElementById(el.getAttribute(attr) ?? "") ?? null;
/** The dialog a declarative opener shows, if the wiring is right. */
const openedDialog = (doc: Document) => {
  const d = target($(doc, "[commandfor][command=show-modal]"), "commandfor");
  return d?.matches("dialog.sn-dialog") ? d : null;
};
/** Closes its dialog without JavaScript, by either platform route. */
const closes = (b: Element, dialog: Element) =>
  (["close", "request-close"].includes(b.getAttribute("command") ?? "") &&
    target(b, "commandfor") === dialog) ||
  (b.getAttribute("type") !== "button" &&
    (b.getAttribute("formmethod") ?? b.closest("form")?.getAttribute("method")) === "dialog");
const buttonNamed = (root: Document | Element | null, name: RegExp) =>
  root ? $$(root, "button").find((b) => name.test(textOf(b))) : undefined;
const checked = (el: Element | undefined) => !!el?.hasAttribute("checked");
const isNamed = (el: Element) =>
  el.hasAttribute("aria-label") || !!textOf(target(el, "aria-labelledby"));

export const TASKS: Task[] = [
  {
    id: "confirm-dialog",
    split: "dev",
    prompt:
      "A 'Delete budget' button that opens a modal confirmation dialog. The dialog has a heading, one sentence explaining what happens, and Cancel and Delete buttons; Delete must look destructive. Use no JavaScript.",
    checks: [
      has("modal is a <dialog> with the dialog class", "dialog.sn-dialog"),
      {
        name: "opener uses commandfor + command=show-modal pointing at the dialog",
        pass: (doc) => {
          const opener = $(doc, "[commandfor][command=show-modal]");
          return (
            resolves(opener, "commandfor") &&
            doc.getElementById(opener!.getAttribute("commandfor")!)?.tagName === "DIALOG"
          );
        },
      },
      {
        name: "dialog is named by its heading",
        pass: (doc) => {
          const d = $(doc, "dialog");
          return resolves(d, "aria-labelledby") || !!d?.getAttribute("aria-label");
        },
      },
      has("buttons close it through form method=dialog", "dialog form[method=dialog] button"),
      has("Delete is a danger button", "dialog .sn-button[data-variant=danger]"),
      noScript,
    ],
  },
  {
    id: "account-tabs",
    split: "dev",
    prompt:
      "Tabs for an account page with three panels: Profile, Billing and Notifications. Profile is selected when the page loads. Include whatever script the tabs need.",
    checks: [
      has("tabs wrapper with the behaviour hook", ".sn-tabs[data-sn~=tabs]"),
      has("a tablist", "[role=tablist]"),
      count("three tabs", "[role=tab]", 3),
      count("three panels", "[role=tabpanel]", 3),
      {
        name: "only the first tab is selected",
        pass: (doc) => {
          const tabs = $$(doc, "[role=tab]");
          return (
            tabs[0]?.getAttribute("aria-selected") === "true" &&
            tabs.slice(1).every((t) => t.getAttribute("aria-selected") !== "true")
          );
        },
      },
      count("two panels hidden on load", "[role=tabpanel][hidden]", 2),
      {
        name: "every tab controls a panel that exists",
        pass: (doc) => {
          const tabs = $$(doc, "[role=tab]");
          return tabs.length > 0 && tabs.every((t) => resolves(t, "aria-controls"));
        },
      },
      callsEnhance,
    ],
  },
  {
    id: "signup-form",
    split: "dev",
    prompt:
      "A sign-up form with an email address (required), a password (required, at least 8 characters), a checkbox to accept the terms, and a submit button. Use native browser validation, no JavaScript.",
    checks: [
      has("email field uses the field component", "label.sn-field input[type=email][required]"),
      has(
        "password field uses the field component",
        "label.sn-field input[type=password][required][minlength='8']",
      ),
      has(
        "terms checkbox is a styled checkbox in a choice label",
        "label.sn-choice input[type=checkbox].sn-checkbox",
      ),
      has(
        "submit is a library button",
        "form button.sn-button:not([type=button]), form input[type=submit].sn-button",
      ),
      noScript,
    ],
  },
  {
    id: "stat-cards",
    split: "dev",
    prompt:
      "A responsive grid of three summary cards for a finance dashboard: Spent, Saved and Income. Make Saved the highlighted hero card and give Income a small 'New' badge.",
    checks: [
      has("a responsive grid layout", ".sn-grid"),
      count("three cards", ".sn-card", 3),
      has("cards sit in the grid", ".sn-grid > .sn-card, .sn-grid > * > .sn-card"),
      count("one hero card", ".sn-card[data-tone=hero]", 1),
      has("a badge", ".sn-badge"),
    ],
  },
  {
    id: "save-toast",
    split: "dev",
    prompt:
      "A Save button that shows a short success notification saying 'Saved' when clicked. Include the script.",
    checks: [
      has("a library button", "button.sn-button"),
      {
        name: "imports toast from @snootui/core",
        pass: (doc) =>
          /import\s*\{[^}]*\btoast\b[^}]*\}\s*from\s*["']@snootui\/core(\/toast)?["']/.test(
            scripts(doc),
          ),
      },
      {
        name: "calls toast('Saved')",
        pass: (doc) => /\btoast\(\s*["'`]Saved["'`]/.test(scripts(doc)),
      },
      {
        name: "no hand-rolled toast markup",
        pass: (doc) => !$(doc, "[class*=toast]:not(script), [role=status]:not(.sn-alert)"),
      },
    ],
  },
  {
    id: "themed-aside",
    split: "dev",
    prompt:
      "A page in the dark colour scheme of the default theme. Inside it, an aside rendered in the 'terminal' theme containing a warning alert with a title.",
    checks: [
      has("dark colour scheme set by attribute", "[data-color-scheme=dark]"),
      has(
        "an aside in the terminal theme",
        "aside[data-theme=terminal], [data-theme=terminal] aside",
      ),
      has("an alert inside the terminal theme", "[data-theme=terminal] .sn-alert"),
      has("the alert has a tone", "[data-theme=terminal] .sn-alert[data-tone]"),
      has("the alert has a title", ".sn-alert .sn-alert-title"),
      {
        name: "theme and colour scheme kept separate",
        pass: (doc) =>
          !$$(doc, "[data-theme]").some((el) =>
            /dark|light/.test(el.getAttribute("data-theme") ?? ""),
          ),
      },
    ],
  },
  {
    id: "faq-accordion",
    split: "dev",
    prompt:
      "An FAQ with three questions and short answers about a budgeting app. The first one is open when the page loads, and opening one closes the others. Use no JavaScript.",
    checks: [
      count("three disclosure sections", "details.sn-accordion", 3),
      {
        name: "sections share a name, so only one is open",
        pass: (doc) => {
          const names = $$(doc, "details").map((d) => d.getAttribute("name"));
          return !!names[0] && names.every((n) => n === names[0]);
        },
      },
      {
        name: "only the first is open",
        pass: (doc) => {
          const all = $$(doc, "details");
          return all.length > 0 && all.every((d, i) => d.hasAttribute("open") === (i === 0));
        },
      },
      {
        name: "every section has a summary",
        pass: (doc) => {
          const all = $$(doc, "details");
          return all.length > 0 && all.every((d) => !!textOf($(d, "summary")));
        },
      },
      noScript,
    ],
  },
  {
    id: "actions-menu",
    split: "dev",
    prompt:
      "An 'Actions' button that opens a dropdown menu with Rename, Duplicate and Delete. Delete is separated from the others by a line and looks destructive. Arrow keys must work; include whatever script that needs.",
    checks: [
      {
        name: "button opens the menu popover natively",
        pass: (doc) =>
          !!target($(doc, "button[popovertarget]"), "popovertarget")?.matches(".sn-menu[popover]"),
      },
      has("the popover is a menu", ".sn-popover.sn-menu[role=menu]"),
      count("three menu items", ".sn-menu [role=menuitem]", 3),
      {
        name: "Delete has the negative tone",
        pass: (doc) =>
          $$(doc, ".sn-menu [role=menuitem][data-tone=negative]").map(textOf).join() === "Delete",
      },
      has("a separator", ".sn-menu hr, .sn-menu [role=separator]"),
      callsEnhance,
    ],
  },
  {
    id: "transactions-table",
    split: "dev",
    prompt:
      "A table of four recent transactions with Date, Merchant and Amount columns. It scrolls inside a short box with its header row always visible, rows are striped, and amounts line up as numbers.",
    checks: [
      has("a library table in its scroll wrapper", ".sn-table-wrap table.sn-table"),
      has("sticky header", ".sn-table[data-sticky]"),
      has("striped rows", ".sn-table[data-zebra]"),
      count("three column headers with scope", ".sn-table thead th[scope=col]", 3),
      count("four rows", ".sn-table tbody tr", 4),
      count("every amount is numeric", ".sn-table tbody tr > [data-numeric]:last-child", 4),
    ],
  },
  {
    id: "notification-settings",
    split: "dev",
    prompt:
      "Two on/off settings that apply immediately, with no submit button: 'Email notifications', which is on, and 'Weekly summary', which is off. Markup only, no JavaScript.",
    checks: [
      count("two switches in choice rows", "label.sn-choice input[type=checkbox].sn-switch", 2),
      count("exposed as switches", "input[type=checkbox][role=switch]", 2),
      {
        name: "only Email notifications is on",
        pass: (doc) => {
          const all = $$(doc, "input[type=checkbox]");
          return all.length === 2 && checked(all[0]) && !checked(all[1]);
        },
      },
      noScript,
    ],
  },
  {
    id: "empty-invoices",
    split: "dev",
    prompt:
      "What an invoices page shows when there are no invoices yet: an icon, a heading, one sentence and a 'Create invoice' button.",
    checks: [
      has("the empty state component", ".sn-empty"),
      has("its icon, hidden from screen readers", ".sn-empty .sn-empty-icon[aria-hidden=true]"),
      has("its title is a heading", ":is(h1, h2, h3, h4).sn-empty-title"),
      count("one library button", ".sn-empty .sn-button", 1),
    ],
  },
  {
    id: "category-combobox",
    split: "dev",
    prompt:
      "A 'Category' field where typing filters a list of suggestions to pick from: Groceries, Transport, Eating out, Bills and Health. Include whatever script it needs.",
    checks: [
      has("the combobox component", ".sn-combobox input[role=combobox]"),
      {
        name: "input controls a listbox popover",
        pass: (doc) =>
          !!target($(doc, "input[role=combobox]"), "aria-controls")?.matches(
            ".sn-listbox[role=listbox][popover]",
          ),
      },
      count("five options", "[role=listbox] [role=option]", 5),
      callsEnhance,
    ],
  },
  {
    id: "receipt-upload",
    split: "dev",
    prompt:
      "A drop zone for uploading several receipts, PDF or images only, that lists the chosen files under it. Include whatever script it needs.",
    checks: [
      has("a file input inside the drop zone", "label.sn-dropzone input[type=file][multiple]"),
      {
        name: "accepts PDF and images",
        pass: (doc) => {
          const accept = $(doc, "input[type=file]")?.getAttribute("accept") ?? "";
          return /pdf/i.test(accept) && /image\/|\.(png|jpe?g)/i.test(accept);
        },
      },
      {
        name: "file list is the output tied to the input",
        pass: (doc) =>
          !!target($(doc, "output.sn-dropzone-files"), "for")?.matches("input[type=file]"),
      },
      callsEnhance,
    ],
  },
  {
    id: "budget-progress",
    split: "dev",
    prompt:
      "Three budget progress bars, in this order: Groceries is 40% used; Eating out is 90% used and should look close to its limit; Travel has gone over its budget and should look like it. No JavaScript.",
    checks: [
      count("three progress bars", ".sn-progress[role=progressbar]", 3),
      {
        name: "Groceries is drawn and announced at 40",
        pass: (doc) => {
          const bar = $(doc, ".sn-progress");
          return (
            bar?.getAttribute("aria-valuenow") === "40" &&
            /--value:\s*40\s*(;|$)/.test(bar.getAttribute("style") ?? "")
          );
        },
      },
      {
        name: "tones match each budget",
        pass: (doc) =>
          $$(doc, ".sn-progress")
            .map((b) => b.getAttribute("data-tone") ?? "")
            .join() === ",close,over",
      },
      {
        name: "every bar is named",
        pass: (doc) => {
          const bars = $$(doc, ".sn-progress");
          return bars.length > 0 && bars.every(isNamed);
        },
      },
      {
        name: "every bar has the fill element",
        pass: (doc) => {
          const bars = $$(doc, ".sn-progress");
          return bars.length > 0 && bars.every((b) => !!$(b, "span"));
        },
      },
      noScript,
    ],
  },
  {
    id: "dark-mode-switch",
    split: "dev",
    prompt:
      "A 'Dark mode' on/off switch that changes the whole page's colour scheme between light and dark, and remembers the choice for the next visit. Include the script.",
    checks: [
      has("a labelled switch", "label input[type=checkbox][role=switch].sn-switch"),
      {
        name: "imports setColorScheme from @snootui/core",
        pass: (doc) =>
          /import\s*\{[^}]*\bsetColorScheme\b[^}]*\}\s*from\s*["']@snootui\/core(\/theme)?["']/.test(
            scripts(doc),
          ),
      },
      {
        name: "calls setColorScheme",
        pass: (doc) => /\bsetColorScheme\(/.test(scripts(doc)),
      },
      {
        name: "listens to the switch",
        pass: (doc) => /["'](change|input|click)["']|\bon(change|input|click)\b/.test(scripts(doc)),
      },
    ],
  },
  {
    id: "app-shell-page",
    split: "dev",
    prompt:
      "The overview page of a finance app: a sidebar with links to Overview (the current page), Transactions and Settings, and a main area with a heading, two figures (Balance and Spent this month) and a table of three recent transactions with Merchant and Amount columns.",
    checks: [
      has("the app shell with its sidebar", ".sn-shell > nav.sn-sidebar"),
      {
        name: "sidebar is a named landmark",
        pass: (doc) => {
          const nav = $(doc, "nav.sn-sidebar");
          return !!nav && isNamed(nav);
        },
      },
      {
        name: "only Overview is marked as the current page",
        pass: (doc) => $$(doc, "nav [aria-current=page]").map(textOf).join() === "Overview",
      },
      has("main area with a heading", ".sn-shell > main :is(h1, h2, h3)"),
      count("two stat tiles", "main .sn-stat", 2),
      count("each stat has a label and a value", ".sn-stat-label + .sn-stat-value", 2),
      count("three table rows", "main table.sn-table tbody tr", 3),
      count("amounts are numeric", "main .sn-table tbody tr > [data-numeric]:last-child", 3),
    ],
  },
  {
    id: "account-settings-page",
    split: "dev",
    prompt:
      "An account settings page with two tabs. Profile, selected on load, has a required Name field and a Save button; saving shows a short 'Profile saved' notification without leaving the page. Notifications has two on/off settings, Email and Push, with only Email on. Include the script.",
    checks: [
      has("tabs with the behaviour hook", ".sn-tabs[data-sn~=tabs] [role=tablist]"),
      count("two tabs", "[role=tab]", 2),
      count("the second panel is hidden on load", "[role=tabpanel] ~ [role=tabpanel][hidden]", 1),
      {
        name: "Name field is in the first panel",
        pass: (doc) =>
          !!$(doc, "[role=tabpanel]")?.querySelector(".sn-field input[required]:not([type=email])"),
      },
      {
        name: "two switches in the second panel, first on",
        pass: (doc) => {
          const all = $$(doc, "[role=tabpanel][hidden] input.sn-switch");
          return all.length === 2 && checked(all[0]) && !checked(all[1]);
        },
      },
      callsEnhance,
      {
        name: "imports and calls toast('Profile saved')",
        pass: (doc) =>
          /import\s*\{[^}]*\btoast\b/.test(scripts(doc)) &&
          /\btoast\(\s*["'`]Profile saved/.test(scripts(doc)),
      },
      {
        name: "saving does not reload the page",
        pass: (doc) =>
          /preventDefault\(/.test(scripts(doc)) ||
          buttonNamed(doc, /save/i)?.getAttribute("type") === "button",
      },
    ],
  },
  {
    id: "edit-convert-form",
    split: "dev",
    prompt:
      "Convert this plain HTML form to the library's components. Keep where it posts to, the field names and the validation.",
    start: `
<form action="/login" method="post">
  <div>
    <label for="email">Email</label>
    <input id="email" name="email" type="email" required>
  </div>
  <div>
    <label for="password">Password</label>
    <input id="password" name="password" type="password" required minlength="8">
  </div>
  <div>
    <input id="remember" name="remember" type="checkbox">
    <label for="remember">Remember me</label>
  </div>
  <button type="submit">Log in</button>
</form>`,
    checks: [
      has("still posts to /login", "form[action='/login'][method=post]"),
      has(
        "email is a field, name and validation kept",
        ".sn-field input[name=email][type=email][required]",
      ),
      has(
        "password is a field, name and validation kept",
        ".sn-field input[name=password][type=password][required][minlength='8']",
      ),
      has(
        "remember me is a styled checkbox, name kept",
        ".sn-choice input[name=remember][type=checkbox].sn-checkbox",
      ),
      has("submit is a library button", "form button.sn-button:not([type=button])"),
    ],
  },
  {
    id: "edit-add-tab",
    split: "dev",
    prompt:
      "Add a third tab, Security, after Billing, with a panel that says 'Two-factor authentication is off.' Profile stays selected. Return the whole snippet.",
    start: `
<div class="sn-tabs" data-sn="tabs">
  <div role="tablist" aria-label="Account">
    <button role="tab" id="tab-profile" aria-selected="true" aria-controls="panel-profile">Profile</button>
    <button role="tab" id="tab-billing" aria-selected="false" aria-controls="panel-billing" tabindex="-1">Billing</button>
  </div>
  <div role="tabpanel" id="panel-profile" aria-labelledby="tab-profile">Your name and photo.</div>
  <div role="tabpanel" id="panel-billing" aria-labelledby="tab-billing" hidden>Your card ends in 4242.</div>
</div>`,
    checks: [
      {
        name: "tabs in order: Profile, Billing, Security",
        pass: (doc) =>
          $$(doc, ".sn-tabs [role=tab]").map(textOf).join() === "Profile,Billing,Security",
      },
      {
        name: "Security is an unselected tab outside the tab order",
        pass: (doc) =>
          !!$$(doc, "[role=tab]")
            .find((t) => textOf(t) === "Security")
            ?.matches("[aria-selected=false][tabindex='-1']"),
      },
      {
        name: "Security controls a hidden panel with the text",
        pass: (doc) => {
          const panel = target(
            $$(doc, "[role=tab]").find((t) => textOf(t) === "Security"),
            "aria-controls",
          );
          return (
            !!panel?.matches("[role=tabpanel][hidden]") &&
            /two-factor authentication is off/i.test(textOf(panel))
          );
        },
      },
      {
        name: "the other panels are unchanged and Profile is still selected",
        pass: (doc) =>
          $$(doc, "[role=tab]").length === 3 &&
          !!$(doc, "#tab-profile[aria-selected=true]") &&
          textOf($(doc, "#panel-profile:not([hidden])")) === "Your name and photo." &&
          textOf($(doc, "#panel-billing[hidden]")) === "Your card ends in 4242.",
      },
    ],
  },
  {
    id: "edit-fix-dialog",
    split: "dev",
    prompt:
      "This has three bugs: the button does not open the dialog, the dialog's buttons reload the page instead of closing it, and Remove should be red but is not. Fix them without JavaScript and change nothing else. Return the whole snippet.",
    start: `
<button class="sn-button" data-variant="secondary" commandfor="remove-member" command="show-modal">Remove member</button>
<dialog class="sn-dialog" id="remove-member-dialog" closedby="any" aria-labelledby="remove-title">
  <h2 id="remove-title">Remove Sam?</h2>
  <p>They lose access to this budget.</p>
  <form class="sn-dialog-actions">
    <button class="sn-button" data-variant="secondary" value="cancel">Cancel</button>
    <button class="sn-button" data-variant="destructive" value="remove">Remove</button>
  </form>
</dialog>`,
    checks: [
      { name: "the button opens the dialog", pass: (doc) => !!openedDialog(doc) },
      {
        name: "both buttons close it",
        pass: (doc) => {
          const d = $(doc, "dialog");
          const buttons = d ? $$(d, "button") : [];
          return buttons.length === 2 && buttons.every((b) => closes(b, d!));
        },
      },
      has("Remove is a danger button", "dialog .sn-button[data-variant=danger][value=remove]"),
      {
        name: "the rest is unchanged, with no JavaScript",
        // Only meaningful once something was fixed: the untouched snippet must not earn it.
        pass: (doc) =>
          !!openedDialog(doc) &&
          !scripts(doc).trim() &&
          textOf($(doc, "dialog #remove-title")) === "Remove Sam?" &&
          !!$(doc, "dialog[closedby=any]") &&
          !!$(doc, "dialog .sn-button[data-variant=secondary][value=cancel]"),
      },
    ],
  },

  {
    id: "period-picker",
    split: "holdout",
    prompt:
      "A compact control for picking exactly one of Week, Month or Year, shown side by side, with Month picked. It is part of a form and submits as 'period'. No JavaScript.",
    checks: [
      has("the segmented control", "fieldset.sn-segmented"),
      count("three radios submitted as period", ".sn-segmented input[type=radio][name=period]", 3),
      {
        name: "only Month is picked",
        pass: (doc) =>
          $$(doc, ".sn-segmented input[checked]")
            .map((el) => textOf(el.closest("label")))
            .join() === "Month",
      },
      {
        name: "the group is named",
        pass: (doc) => {
          const set = $(doc, "fieldset");
          return !!set && (!!textOf($(set, "legend")) || isNamed(set));
        },
      },
      noScript,
    ],
  },
  {
    id: "filter-sheet",
    split: "holdout",
    prompt:
      "A 'Filters' button that slides a panel in from the right edge of the screen. The panel has a heading, checkboxes for Everyday and Savings accounts, and an Apply button that closes it. No JavaScript.",
    checks: [
      { name: "a button opens the panel as a modal", pass: (doc) => !!openedDialog(doc) },
      has("docked to the right", "dialog.sn-dialog[data-side=right]"),
      {
        name: "the panel is named",
        pass: (doc) => {
          const d = $(doc, "dialog");
          return !!d && isNamed(d);
        },
      },
      count("two styled checkboxes", "dialog .sn-choice input[type=checkbox].sn-checkbox", 2),
      {
        name: "Apply closes it",
        pass: (doc) => {
          const d = $(doc, "dialog");
          const b = buttonNamed(d, /apply/i);
          return !!d && !!b && closes(b, d);
        },
      },
      noScript,
    ],
  },
  {
    id: "kpi-row",
    split: "holdout",
    prompt:
      "A row of three key figures with how each changed since last month: Revenue $48,200, up 12%, which is good; Costs $19,750, up 8%, which is bad; Customers 1,204, no change.",
    checks: [
      count("three stat tiles", ".sn-stat", 3),
      count("each has a label", ".sn-stat .sn-stat-label", 3),
      count("each has a value", ".sn-stat .sn-stat-value", 3),
      {
        name: "Revenue went up, and that is good",
        pass: (doc) =>
          !!$$(doc, ".sn-stat")
            .find((s) => /revenue/i.test(textOf(s)))
            ?.querySelector(".sn-stat-delta[data-trend=up][data-tone=good]"),
      },
      {
        name: "Costs went up, and that is bad",
        pass: (doc) =>
          !!$$(doc, ".sn-stat")
            .find((s) => /costs/i.test(textOf(s)))
            ?.querySelector(".sn-stat-delta[data-trend=up][data-tone=bad]"),
      },
      {
        name: "Customers shows no trend",
        pass: (doc) => {
          const s = $$(doc, ".sn-stat").find((x) => /customers/i.test(textOf(x)));
          return !!s && !$(s, "[data-trend=up], [data-trend=down]");
        },
      },
    ],
  },
  {
    id: "copy-api-key",
    split: "holdout",
    prompt:
      "A read-only field holding the API key 'key_test_4f9a' with a Copy button joined to it that copies the key and says so. Include whatever script it needs.",
    checks: [
      has(
        "a read-only input in an input group",
        ".sn-input-group input[readonly][value=key_test_4f9a]",
      ),
      has("a library button wired to copy", ".sn-input-group button.sn-button[data-sn~=copy]"),
      {
        name: "the button copies the key",
        pass: (doc) => {
          const b = $(doc, "[data-sn~=copy]");
          const from = b?.getAttribute("data-copy-from");
          return (
            b?.getAttribute("data-copy") === "key_test_4f9a" ||
            (!!from && $(doc, from)?.getAttribute("value") === "key_test_4f9a")
          );
        },
      },
      callsEnhance,
    ],
  },
  {
    id: "guest-stepper",
    split: "holdout",
    prompt:
      "A 'Guests' number field from 1 to 10, starting at 2, with minus and plus buttons on either side. Include whatever script it needs.",
    checks: [
      has("the number field component", ".sn-input-group.sn-number"),
      has(
        "a number input with its limits",
        ".sn-number input[type=number][min='1'][max='10'][value='2']",
      ),
      has("a minus button that steps down", ".sn-number button[data-step='-1'][aria-label]"),
      has("a plus button that steps up", ".sn-number button[data-step='1'][aria-label]"),
      {
        name: "Guests labels the input, not a button",
        pass: (doc) => {
          const input = $(doc, "input[type=number]");
          const label = $$(doc, "label").find((l) => /guests/i.test(textOf(l)));
          // A label wrapped around the group names its first button instead of the input.
          return (
            !!input &&
            ((!!label && target(label, "for") === input) ||
              /guests/i.test(input.getAttribute("aria-label") ?? "") ||
              /guests/i.test(textOf(target(input, "aria-labelledby"))))
          );
        },
      },
      callsEnhance,
    ],
  },
  {
    id: "checkout-steps",
    split: "holdout",
    prompt:
      "A progress indicator for a checkout with four steps: Basket, Delivery, Payment and Confirm. The first two are done and the customer is on Payment.",
    checks: [
      has("an ordered list with the steps component", "ol.sn-steps"),
      count("four steps", ".sn-steps > li", 4),
      {
        name: "only Payment is the current step",
        pass: (doc) => $$(doc, ".sn-steps [aria-current=step]").map(textOf).join() === "Payment",
      },
      {
        name: "the list is named",
        pass: (doc) => {
          const list = $(doc, ".sn-steps");
          return !!list && (isNamed(list) || !!list.closest("nav[aria-label]"));
        },
      },
    ],
  },
  {
    id: "new-transaction-dialog",
    split: "holdout",
    prompt:
      "A 'New transaction' button that opens a modal form: a required amount with a $ shown inside the field, a category dropdown (Groceries, Transport, Bills) and a date. Save closes it once the form is valid; Cancel must close it even when the form is empty. No JavaScript.",
    checks: [
      { name: "a button opens the modal", pass: (doc) => !!openedDialog(doc) },
      {
        name: "the modal is named",
        pass: (doc) => {
          const d = $(doc, "dialog");
          return !!d && isNamed(d);
        },
      },
      has("required amount in an input group", "dialog .sn-input-group input[required]"),
      {
        name: "$ is shown inside the group",
        pass: (doc) => textOf($(doc, ".sn-input-group")).includes("$"),
      },
      count(
        "a dropdown with three categories",
        "dialog :is(.sn-field select, select.sn-select) option:not([value=''])",
        3,
      ),
      has("a native date field", "dialog .sn-field input[type=date]"),
      {
        name: "Save validates, then closes",
        pass: (doc) => {
          const d = $(doc, "dialog");
          const b = buttonNamed(d, /save/i);
          return (
            !!d &&
            !!b &&
            closes(b, d) &&
            !b.hasAttribute("command") &&
            !b.matches("[formnovalidate]")
          );
        },
      },
      {
        name: "Cancel closes without validating",
        pass: (doc) => {
          const d = $(doc, "dialog");
          const b = buttonNamed(d, /cancel/i);
          if (!d || !b || !closes(b, d)) return false;
          return (
            b.matches("[command]:not([type=submit]), [formnovalidate]") ||
            !b.closest("form")?.querySelector("[required]")
          );
        },
      },
      noScript,
    ],
  },
  {
    id: "edit-field-error",
    split: "holdout",
    prompt:
      "The server rejected this form because the email is already registered. Show the email field as invalid with the message 'That email is already registered.' and keep what the person typed. Return the whole snippet. No JavaScript.",
    start: `
<form class="sn-stack" action="/signup" method="post">
  <label class="sn-field">
    <span>Name</span>
    <input name="name" value="Sam Lee" required />
  </label>
  <label class="sn-field">
    <span>Email</span>
    <input name="email" type="email" value="sam@example.com" required />
  </label>
  <button class="sn-button">Sign up</button>
</form>`,
    checks: [
      has("email is marked invalid", ".sn-field input[name=email][aria-invalid=true]"),
      {
        name: "the message is the field's hint, and described by it",
        pass: (doc) => {
          const input = $(doc, "input[name=email]");
          const ids = (input?.getAttribute("aria-describedby") ?? "").split(/\s+/);
          return ids.some((id) => {
            const el = id ? doc.getElementById(id) : null;
            return (
              !!el?.matches(".sn-field .sn-field-hint") && /already registered/i.test(textOf(el))
            );
          });
        },
      },
      {
        name: "typed values are kept and Name is not marked invalid",
        pass: (doc) =>
          !!$(doc, "[aria-invalid=true]") &&
          !!$(doc, "input[name=email][value='sam@example.com']") &&
          !!$(doc, "input[name=name][value='Sam Lee']:not([aria-invalid=true])"),
      },
    ],
  },
];

export const taskById = (id: string) => TASKS.find((t) => t.id === id);
