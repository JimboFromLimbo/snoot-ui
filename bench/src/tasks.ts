/**
 * The tasks: everyday UI requests written the way a person asks, never naming a class. Each one
 * is graded by assertions on the markup it returns; the generic checks in grade.ts run on all.
 *
 * Add tasks freely, but never edit an existing one's prompt or checks: results are compared
 * across runs by task id, so change the id (e.g. `confirm-dialog@2`) when the task changes.
 */
import { scripts } from "./grade.ts";

type Check = { name: string; pass: (doc: Document) => boolean };
export type Task = { id: string; prompt: string; checks: Check[] };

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

export const TASKS: Task[] = [
  {
    id: "confirm-dialog",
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
];

export const taskById = (id: string) => TASKS.find((t) => t.id === id);
