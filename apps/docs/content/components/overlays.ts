import type { ComponentDoc } from "../types.ts";

export const overlays: ComponentDoc[] = [
  {
    slug: "dialog",
    title: "Dialog",
    group: "Overlays",
    summary:
      "A modal dialog on native <dialog>. Focus trap, Esc, inert background and the top layer come from the browser.",
    js: "none",
    native: "<dialog> + command",
    tokens: ["dialog"],
    examples: [
      {
        name: "basic",
        title: "Dialog",
        note: 'Opened by an invoker command (<code>commandfor</code> + <code>command="show-modal"</code>); <code>enhance()</code> polyfills it where missing. <code>closedby="any"</code> closes on backdrop click.',
        html: `
          <button class="sn-button" data-variant="secondary" commandfor="confirm" command="show-modal">Open dialog</button>
          <dialog class="sn-dialog" id="confirm" closedby="any" data-light-dismiss aria-labelledby="confirm-title">
            <h2 id="confirm-title">Delete this budget?</h2>
            <p>Its history stays in your transactions.</p>
            <form method="dialog" class="sn-dialog-actions">
              <button class="sn-button" data-variant="secondary" value="cancel">Cancel</button>
              <button class="sn-button" data-variant="danger" value="delete">Delete</button>
            </form>
          </dialog>`,
      },
    ],
    a11y: [
      "Name the dialog with <code>aria-labelledby</code> pointing at its heading.",
      '<code>form method="dialog"</code> closes it and sets <code>returnValue</code> to the button\'s value; focus returns to the opener.',
    ],
  },
  {
    slug: "alert-dialog",
    title: "Alert dialog",
    group: "Overlays",
    summary:
      "A dialog that asks for a decision. Esc cancels, but a stray click outside never dismisses it.",
    js: "none",
    native: 'closedby="closerequest"',
    tokens: ["dialog"],
    examples: [
      {
        name: "basic",
        title: "Alert dialog",
        html: `
          <button class="sn-button" data-variant="danger" commandfor="alert-dialog" command="show-modal">Close account…</button>
          <dialog class="sn-dialog" id="alert-dialog" role="alertdialog" closedby="closerequest" aria-labelledby="alert-title" aria-describedby="alert-desc">
            <h2 id="alert-title">Close your account?</h2>
            <p id="alert-desc">Your budgets and history are deleted. Esc cancels; clicking outside does nothing.</p>
            <form method="dialog" class="sn-dialog-actions">
              <button class="sn-button" data-variant="secondary" value="cancel" autofocus>Keep account</button>
              <button class="sn-button" data-variant="danger" value="close">Close account</button>
            </form>
          </dialog>`,
      },
    ],
    a11y: [
      '<code>role="alertdialog"</code> with <code>aria-describedby</code> reads the consequence when it opens.',
      "Put <code>autofocus</code> on the safe choice so Enter never destroys anything by accident.",
    ],
  },
  {
    slug: "sheet",
    title: "Sheet",
    group: "Overlays",
    summary: "A dialog docked to an edge that slides in from it: filters, navigation or details.",
    js: "none",
    native: "<dialog data-side>",
    tokens: ["dialog"],
    examples: [
      {
        name: "sides",
        title: "Sides",
        html: `
          <div class="sn-cluster">
            <button class="sn-button" data-variant="secondary" commandfor="sheet-right" command="show-modal">Filters (right sheet)</button>
            <button class="sn-button" data-variant="secondary" commandfor="sheet-left" command="show-modal">Menu (left sheet)</button>
            <button class="sn-button" data-variant="secondary" commandfor="sheet-bottom" command="show-modal">Details (bottom sheet)</button>
          </div>
          <dialog class="sn-dialog" id="sheet-right" data-side="right" closedby="any" data-light-dismiss aria-labelledby="sheet-right-title">
            <div class="sn-stack">
              <h2 id="sheet-right-title">Filters</h2>
              <fieldset class="sn-choice-group">
                <legend>Accounts</legend>
                <label class="sn-choice"><input type="checkbox" class="sn-checkbox" checked /> Everyday</label>
                <label class="sn-choice"><input type="checkbox" class="sn-checkbox" /> Savings</label>
              </fieldset>
              <form method="dialog" class="sn-dialog-actions">
                <button class="sn-button" value="apply">Apply</button>
              </form>
            </div>
          </dialog>
          <dialog class="sn-dialog" id="sheet-left" data-side="left" closedby="any" data-light-dismiss aria-label="Navigation">
            <nav class="sn-stack" style="--gap: 8px" aria-label="Main">
              <a class="sn-link" data-tone="quiet" href="#sides">Overview</a>
              <a class="sn-link" data-tone="quiet" href="#sides">Budgets</a>
              <a class="sn-link" data-tone="quiet" href="#sides">Settings</a>
            </nav>
          </dialog>
          <dialog class="sn-dialog" id="sheet-bottom" data-side="bottom" closedby="any" data-light-dismiss aria-labelledby="sheet-bottom-title">
            <h2 id="sheet-bottom-title">Fresh Mart · $42.10</h2>
            <p>Groceries · Everyday account · Dec 12</p>
          </dialog>`,
      },
    ],
    a11y: ["A sheet is a modal dialog: the same focus trap, Esc and labelling rules apply."],
  },
  {
    slug: "popover",
    title: "Popover & tooltip",
    group: "Overlays",
    summary:
      "Non-modal floating content on the native popover API, positioned with CSS anchor positioning.",
    js: "none",
    native: "popover + anchor positioning",
    tokens: ["popover", "tooltip"],
    examples: [
      {
        name: "basic",
        title: "Popover",
        html: `
          <button class="sn-button" data-variant="secondary" popovertarget="pop" style="anchor-name: --pop">Popover</button>
          <div class="sn-popover" id="pop" popover style="position-anchor: --pop">
            Native popover: light dismiss and top layer, zero JS.
          </div>`,
      },
      {
        name: "tooltip",
        title: "Tooltip",
        note: '<code>popover="hint"</code> opened by <code>interestfor</code>, so it shows on hover and focus without closing other popovers.',
        html: `
          <button class="sn-button" data-variant="icon" aria-label="Export" aria-describedby="export-tip" interestfor="export-tip" style="anchor-name: --export">⤓</button>
          <div class="sn-popover sn-tooltip" id="export-tip" popover="hint" role="tooltip" style="position-anchor: --export">Export as CSV</div>`,
      },
    ],
    a11y: [
      "<code>popovertarget</code> sets <code>aria-expanded</code> on the button for you.",
      "Esc and clicking outside close an <code>auto</code> popover; only one is open at a time.",
    ],
  },
  {
    slug: "menu",
    title: "Dropdown menu",
    group: "Overlays",
    summary:
      "A list of actions in a popover. enhance() adds the menu keyboard: arrows, type-ahead, Home/End and closing on choose.",
    js: "enhance",
    native: "popover",
    tokens: ["menu"],
    examples: [
      {
        name: "actions",
        title: "Actions menu",
        note: "Checkbox items with <code>data-keep-open</code> stay open after a click; disabled items are skipped.",
        preview: "docs-preview--tall",
        html: `
          <button class="sn-button" data-variant="secondary" popovertarget="actions-menu" aria-haspopup="menu" style="anchor-name: --actions">Actions ▾</button>
          <div class="sn-popover sn-menu" id="actions-menu" popover role="menu" aria-label="Actions" style="position-anchor: --actions">
            <button role="menuitem">Rename <kbd class="sn-kbd">R</kbd></button>
            <button role="menuitem">Duplicate <kbd class="sn-kbd">D</kbd></button>
            <button role="menuitem" disabled>Move to…</button>
            <button role="menuitemcheckbox" aria-checked="true" data-keep-open>Pinned</button>
            <hr />
            <p class="sn-menu-label">Danger zone</p>
            <button role="menuitem" data-tone="negative">Delete</button>
          </div>`,
      },
    ],
    a11y: [
      "Focus moves to the first item on open (the last with ArrowUp from the trigger) and back to the trigger on close.",
      "Type a letter to jump to the next item starting with it; Tab closes the menu.",
    ],
  },
  {
    slug: "context-menu",
    title: "Context menu",
    group: "Overlays",
    summary:
      "The same menu, opened at the pointer by a right-click or the keyboard's menu key, and kept on screen.",
    js: "enhance",
    native: "popover",
    tokens: ["menu"],
    examples: [
      {
        name: "row",
        title: "Row actions",
        note: '<code>data-sn-contextmenu</code> names the menu. Radios inside a <code>role="group"</code> stay exclusive.',
        html: `
          <div class="sn-card" data-sn-contextmenu="row-menu" tabindex="0" style="--sn-card-shadow: none; --sn-card-pad: 12px">
            Right-click (or press the menu key on) this transaction
          </div>
          <div class="sn-popover sn-menu" id="row-menu" popover role="menu" aria-label="Transaction">
            <button role="menuitem">Edit category</button>
            <button role="menuitem">Split</button>
            <div role="group" aria-label="Show as">
              <hr />
              <button role="menuitemradio" aria-checked="true">Expense</button>
              <button role="menuitemradio" aria-checked="false">Transfer</button>
            </div>
          </div>`,
      },
    ],
    a11y: [
      'Make the area focusable (<code>tabindex="0"</code>) so keyboard users can open the menu with the menu key or Shift+F10.',
      "Offer the same actions somewhere visible too: a context menu is a shortcut, not the only way.",
    ],
  },
  {
    slug: "hover-card",
    title: "Hover card",
    group: "Overlays",
    summary:
      "A preview that appears after resting on a link or focusing it. Native interestfor where supported; enhance() polyfills it elsewhere.",
    js: "enhance",
    native: "interestfor",
    tokens: ["menu"],
    examples: [
      {
        name: "person",
        title: "Person preview",
        preview: "docs-preview--tall",
        html: `
          <p>
            Paid by <a class="sn-link" href="#person" interestfor="ada-card" style="anchor-name: --ada">Ada Lovelace</a>
            (hover or focus for a card).
          </p>
          <div class="sn-popover sn-hovercard" id="ada-card" popover style="position-anchor: --ada">
            <div class="sn-cluster">
              <span class="sn-avatar" role="img" aria-label="Ada Lovelace">AL</span>
              <div>
                <strong>Ada Lovelace</strong>
                <p style="margin: 0; font: var(--sn-text-caption)">Shared budget · since 2024</p>
              </div>
            </div>
          </div>`,
      },
    ],
    a11y: [
      "Treat a hover card as extra. Never put the only copy of information or an action in one.",
      "It opens on keyboard focus too, after the same short delay.",
    ],
  },
  {
    slug: "command-palette",
    title: "Command palette",
    group: "Overlays",
    summary:
      "Search every action from one box. A modal dialog with a combobox over an inline list; ⌘K or Ctrl+K opens it.",
    js: "enhance",
    native: "<dialog>",
    tokens: ["command", "listbox", "dialog"],
    examples: [
      {
        name: "basic",
        title: "Command palette",
        html: `
          <button class="sn-button" data-variant="secondary" commandfor="palette" command="show-modal">Search… <kbd class="sn-kbd">⌘K</kbd></button>
          <dialog class="sn-dialog sn-command" id="palette" data-hotkey="k" closedby="any" aria-label="Command palette">
            <input role="combobox" aria-controls="palette-list" aria-expanded="true" aria-autocomplete="list" aria-label="Search commands" placeholder="Type a command or search…" autocomplete="off" autofocus />
            <div class="sn-listbox" id="palette-list" role="listbox" aria-label="Commands">
              <div role="group" aria-labelledby="pal-go">
                <p class="sn-listbox-label" id="pal-go">Go to</p>
                <a role="option" href="#basic" data-keywords="home dashboard">Overview</a>
                <a role="option" href="#basic" data-keywords="spending payments">Transactions</a>
                <a role="option" href="#basic" data-keywords="plan">Budgets</a>
              </div>
              <div role="group" aria-labelledby="pal-do">
                <p class="sn-listbox-label" id="pal-do">Actions</p>
                <div role="option" data-keywords="create add">New transaction <kbd class="sn-kbd">N</kbd></div>
                <div role="option" data-keywords="csv download">Export to CSV</div>
                <div role="option" data-keywords="dark light theme">Switch colour scheme</div>
              </div>
              <p class="sn-listbox-empty">No results</p>
            </div>
          </dialog>`,
      },
    ],
    a11y: [
      "A modal <code>&lt;dialog&gt;</code>: focus moves to the search box (<code>autofocus</code>), Esc closes and focus returns to whatever opened it.",
      'The list is always shown, so the input says <code>aria-expanded="true"</code>; arrows move <code>aria-activedescendant</code> and Enter runs the highlighted command.',
      "Choosing an option clicks it: link options navigate, and your click handlers run actions.",
    ],
  },
];
