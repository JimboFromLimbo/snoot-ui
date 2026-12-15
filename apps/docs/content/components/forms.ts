import type { ComponentDoc } from "../types.ts";

export const forms: ComponentDoc[] = [
  {
    slug: "field",
    title: "Field",
    group: "Forms",
    summary:
      "A label wrapped around one input, select or textarea, with an optional hint. Required fields get an asterisk; invalid styling comes from native validation and adds an error icon.",
    js: "none",
    native: ":user-invalid",
    tokens: ["field"],
    examples: [
      {
        name: "text",
        title: "Inputs",
        note: "Type something invalid, then leave the field: <code>:user-invalid</code> only applies after interaction.",
        html: `
          <div class="sn-stack" style="max-width: 360px">
            <p class="sn-field-hint">* Required fields</p>
            <label class="sn-field">
              <span>Email address</span>
              <input type="email" required placeholder="e.g. you@example.com" aria-describedby="email-hint" />
              <span class="sn-field-hint" id="email-hint">We never share it.</span>
            </label>
            <label class="sn-field">
              <span>Notes</span>
              <textarea rows="3"></textarea>
            </label>
          </div>`,
      },
      {
        name: "optional",
        title: "Marking optional fields instead",
        note: "Pick one convention per product. Here required fields carry no mark and optional ones say so.",
        html: `
          <div class="sn-stack" style="max-width: 360px; --sn-field-required-mark: ''">
            <label class="sn-field">
              <span>Full name</span>
              <input autocomplete="name" required />
            </label>
            <label class="sn-field">
              <span>Promo code <span class="sn-field-optional">(optional)</span></span>
              <input autocomplete="off" />
            </label>
          </div>`,
      },
      {
        name: "disabled",
        title: "Disabled, with a reason",
        html: `
          <label class="sn-field" style="max-width: 360px">
            <span>Team name</span>
            <input value="Blot" disabled aria-describedby="team-hint" />
            <span class="sn-field-hint" id="team-hint">Only owners can rename the team.</span>
          </label>`,
      },
      {
        name: "invalid",
        title: "Invalid from the server",
        html: `
          <label class="sn-field" style="max-width: 360px">
            <span>Amount</span>
            <input inputmode="decimal" value="12,50" aria-invalid="true" aria-describedby="amount-hint" />
            <span class="sn-field-hint" id="amount-hint">Use a dot for decimals, for example 12.50.</span>
          </label>`,
      },
    ],
    a11y: [
      "The wrapping <code>&lt;label&gt;</code> names the control; no <code>for</code>/<code>id</code> pair needed.",
      "Point <code>aria-describedby</code> at the hint so it is read with the field, including when it explains an error.",
      'The asterisk is hidden from screen readers: <code>required</code> is announced already. Explain it once at the top of the form ("* Required fields").',
      "An invalid hint turns red <em>and</em> gains an icon, so the error never rests on colour alone (WCAG 1.4.1). Write it as what went wrong plus how to fix it.",
      "Labels and hints are 14px. Never use the placeholder as the label; keep it for a format example.",
      "When a field is disabled, say why in its hint. Disabled controls are skipped by Tab, so the reason must be visible, not in a tooltip.",
    ],
  },
  {
    slug: "input-group",
    title: "Input group",
    group: "Forms",
    summary: "An input with text, icons or a button inside the same bordered box.",
    js: "none",
    tokens: ["group", "field"],
    examples: [
      {
        name: "adornments",
        title: "Prefix and suffix",
        html: `
          <div class="sn-stack" style="max-width: 360px">
            <div class="sn-input-group">
              <span aria-hidden="true">$</span>
              <input inputmode="decimal" placeholder="0.00" aria-label="Amount" />
              <span>USD</span>
            </div>
            <div class="sn-input-group">
              <input type="search" placeholder="Search transactions" aria-label="Search" />
              <button class="sn-button" data-variant="secondary" data-size="compact">Go</button>
            </div>
          </div>`,
      },
    ],
    a11y: [
      "Adornments are not labels. Give the input its own <code>aria-label</code> or wrap the group in a Field.",
      'Hide purely decorative adornments with <code>aria-hidden="true"</code>; keep meaningful ones (a currency code) readable.',
    ],
  },
  {
    slug: "select",
    title: "Select",
    group: "Forms",
    summary:
      "A native select. Where the browser supports customizable select, the picker is a styled popover; elsewhere it is the plain native one.",
    js: "none",
    native: "appearance: base-select",
    tokens: ["select", "field"],
    examples: [
      {
        name: "basic",
        title: "Select",
        html: `
          <div class="sn-stack" style="max-width: 360px">
            <label class="sn-field">
              <span>Account</span>
              <select>
                <option>Everyday</option>
                <option>Savings</option>
                <option>Credit card</option>
              </select>
            </label>
            <select class="sn-select" aria-label="Sort by">
              <option>Newest first</option>
              <option>Largest first</option>
            </select>
          </div>`,
      },
    ],
    a11y: [
      "It is a real <code>&lt;select&gt;</code>: keyboard, type-ahead, form value and mobile pickers all come from the browser.",
    ],
  },
  {
    slug: "checkbox-radio",
    title: "Checkbox & radio",
    group: "Forms",
    summary:
      "Native checkboxes and radios with a themed box and mark. Indeterminate, form value and keyboard all come from the platform.",
    js: "none",
    native: 'input type="checkbox|radio"',
    tokens: ["checkbox", "radio", "choice"],
    examples: [
      {
        name: "checkboxes",
        title: "Checkboxes",
        html: `
          <fieldset class="sn-choice-group">
            <legend>Notify me about</legend>
            <label class="sn-choice"><input type="checkbox" class="sn-checkbox" checked /> Large purchases</label>
            <label class="sn-choice"><input type="checkbox" class="sn-checkbox" data-demo-indeterminate /> Some categories</label>
            <label class="sn-choice"><input type="checkbox" class="sn-checkbox" disabled /> Weekly digest</label>
          </fieldset>`,
        note: "<code>indeterminate</code> is a property, not an attribute: set <code>el.indeterminate = true</code> in script.",
      },
      {
        name: "radios",
        title: "Radios",
        html: `
          <fieldset class="sn-choice-group">
            <legend>Plan</legend>
            <label class="sn-choice"><input type="radio" class="sn-radio" name="plan" checked /> Monthly</label>
            <label class="sn-choice"><input type="radio" class="sn-radio" name="plan" /> Yearly</label>
          </fieldset>`,
      },
    ],
    a11y: [
      "Group related choices in a <code>&lt;fieldset&gt;</code> with a <code>&lt;legend&gt;</code>; the legend is read with each option.",
      "Radios in one group share a <code>name</code>; arrow keys move between them natively.",
      "Wrap each control and its text in <code>.sn-choice</code>: the whole row, at least 44px tall, is the touch target.",
      "Use checkboxes for any number of picks and radios for exactly one. Past about seven options, a select is easier to scan.",
    ],
  },
  {
    slug: "switch",
    title: "Switch",
    group: "Forms",
    summary: "An on/off setting that applies immediately. A native checkbox with role=switch.",
    js: "none",
    native: 'input type="checkbox" role="switch"',
    tokens: ["switch", "choice"],
    examples: [
      {
        name: "basic",
        title: "Switch",
        html: `
          <div class="sn-stack">
            <label class="sn-choice"><input type="checkbox" role="switch" class="sn-switch" checked /> Notifications</label>
            <label class="sn-choice"><input type="checkbox" role="switch" class="sn-switch" disabled /> Beta features</label>
          </div>`,
      },
    ],
    a11y: [
      "Use a switch for settings that take effect at once; use a checkbox inside forms that are submitted.",
      'Label the setting ("Email notifications"), not the state: the switch already says on or off. Put it in a <code>.sn-choice</code> row so the label is part of the 44px target.',
    ],
  },
  {
    slug: "segmented",
    title: "Segmented",
    group: "Forms",
    summary:
      "One choice out of a few, shown side by side. Radio inputs carry the selection and keyboard.",
    js: "none",
    native: 'input type="radio"',
    tokens: ["segmented"],
    examples: [
      {
        name: "basic",
        title: "Segmented control",
        html: `
          <fieldset class="sn-segmented">
            <legend>Range</legend>
            <label><input type="radio" name="range" value="w" />Week</label>
            <label><input type="radio" name="range" value="m" checked />Month</label>
            <label><input type="radio" name="range" value="y" />Year</label>
          </fieldset>`,
      },
    ],
    a11y: [
      "The legend is visually hidden but still names the group.",
      "With checkboxes instead of radios it becomes a toggle group (several on at once).",
    ],
  },
  {
    slug: "slider",
    title: "Slider",
    group: "Forms",
    summary:
      "A native range input with a themed track and thumb. Firefox fills the track natively; elsewhere enhance() keeps --value in step.",
    js: "enhance",
    native: 'input type="range"',
    tokens: ["slider"],
    examples: [
      {
        name: "basic",
        title: "Slider",
        note: "Render the starting <code>--value</code> (a percentage) on the server so the fill is right before any JS runs.",
        html: `
          <label class="sn-field" style="max-width: 360px">
            <span>Savings rate</span>
            <input type="range" class="sn-slider" min="0" max="50" value="20" style="--value: 40" />
          </label>`,
      },
    ],
    a11y: [
      "Arrow keys, Page Up/Down and Home/End work natively. Name it with a label or <code>aria-label</code>.",
    ],
  },
  {
    slug: "date-input",
    title: "Date & time",
    group: "Forms",
    summary:
      "Native date, time and month inputs in a field. The browser supplies the picker, the keyboard, locale formatting and min/max checks.",
    js: "none",
    native: '<input type="date">',
    tokens: ["field"],
    examples: [
      {
        name: "basic",
        title: "Date, time and month",
        html: `
          <div class="sn-grid" style="--min: 180px">
            <label class="sn-field">
              <span>Payment date</span>
              <input type="date" value="2026-12-24" min="2026-12-01" max="2027-03-31" />
            </label>
            <label class="sn-field">
              <span>Reminder</span>
              <input type="time" value="09:30" />
            </label>
            <label class="sn-field">
              <span>Statement month</span>
              <input type="month" value="2026-12" />
            </label>
          </div>`,
      },
    ],
    a11y: [
      "The native picker is keyboard and screen reader accessible in every browser, which a custom calendar has to earn.",
      "Values are always ISO (<code>2026-12-24</code>) whatever the display locale, so the server never parses a localised date.",
      "Set <code>min</code> and <code>max</code>: out-of-range dates fail <code>:user-invalid</code> like any other constraint.",
    ],
  },
  {
    slug: "otp",
    title: "One-time code",
    group: "Forms",
    summary:
      "A verification code field drawn as boxes. It is one native input, so paste, SMS autofill and undo all work with no JS.",
    js: "none",
    native: 'autocomplete="one-time-code"',
    tokens: ["otp"],
    examples: [
      {
        name: "basic",
        title: "Six digits",
        html: `
          <label class="sn-field" style="justify-items: start">
            <span>Verification code</span>
            <input class="sn-otp" autocomplete="one-time-code" inputmode="numeric" maxlength="6" pattern="\\d{6}" value="4207" />
            <span class="sn-field-hint">We sent it to your phone ending 42.</span>
          </label>`,
      },
      {
        name: "short",
        title: "Four-digit PIN",
        html: `
          <label class="sn-field" style="justify-items: start">
            <span>Card PIN</span>
            <input class="sn-otp" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" autocomplete="off" style="--length: 4" />
          </label>`,
      },
    ],
    a11y: [
      "One input means one label and one announcement, not six unlabeled boxes.",
      "Set <code>--length</code> to the same number as <code>maxlength</code>, and add a <code>pattern</code> so a short code fails validation.",
      '<code>inputmode="numeric"</code> brings up the number pad without the spinner and rounding of <code>type="number"</code>.',
    ],
  },
  {
    slug: "rating",
    title: "Rating",
    group: "Forms",
    summary:
      "Star ratings on native radios: arrow keys choose, the value posts with the form, and hover previews the score. A read-only variant shows fractional scores.",
    js: "none",
    native: '<input type="radio">',
    tokens: ["rating"],
    examples: [
      {
        name: "input",
        title: "Input",
        html: `
          <fieldset class="sn-rating">
            <legend class="sn-visually-hidden">Rate Corner Café</legend>
            <input type="radio" name="stars" value="1" aria-label="1 star" />
            <input type="radio" name="stars" value="2" aria-label="2 stars" />
            <input type="radio" name="stars" value="3" aria-label="3 stars" />
            <input type="radio" name="stars" value="4" aria-label="4 stars" checked />
            <input type="radio" name="stars" value="5" aria-label="5 stars" />
          </fieldset>`,
      },
      {
        name: "display",
        title: "Read-only",
        html: `
          <p class="sn-cluster">
            <span class="sn-rating" role="img" aria-label="4.5 out of 5" style="--value: 4.5"></span>
            <span>4.5 · 312 reviews</span>
          </p>`,
      },
    ],
    a11y: [
      "The radios sit in a <code>&lt;fieldset&gt;</code> whose legend names the question; each star has an <code>aria-label</code>.",
      'The read-only variant is <code>role="img"</code> with the score in its label, since the stars are only a picture.',
      "A focused star grows and darkens instead of showing an outline, which the star mask would clip.",
    ],
  },
  {
    slug: "number-field",
    title: "Number field",
    group: "Forms",
    summary:
      "A number input with big stepper buttons in place of the native spinner. The input keeps its keyboard, min/max/step and validation.",
    js: "enhance",
    native: '<input type="number">',
    tokens: ["number", "field"],
    examples: [
      {
        name: "basic",
        title: "Stepper",
        html: `
          <div class="sn-field" style="max-inline-size: 200px">
            <label for="guests">Guests</label>
            <div class="sn-input-group sn-number">
              <button type="button" data-step="-1" aria-label="Decrease" tabindex="-1">−</button>
              <input type="number" id="guests" value="2" min="1" max="12" />
              <button type="button" data-step="1" aria-label="Increase" tabindex="-1">+</button>
            </div>
          </div>`,
      },
      {
        name: "money",
        title: "Step and adornment",
        note: "The step drives both the buttons and the arrow keys: here, $5 at a time.",
        html: `
          <div class="sn-field" style="max-inline-size: 240px">
            <label for="budget">Monthly budget</label>
            <div class="sn-input-group sn-number">
              <button type="button" data-step="-1" aria-label="Decrease by 5" tabindex="-1">−</button>
              <input type="number" id="budget" value="120" min="0" step="5" inputmode="decimal" />
              <button type="button" data-step="1" aria-label="Increase by 5" tabindex="-1">+</button>
            </div>
          </div>`,
      },
    ],
    a11y: [
      'Use a <code>&lt;div class="sn-field"&gt;</code> with <code>&lt;label for&gt;</code>: a wrapping label would name the first button, not the input.',
      'The input keeps its role and its arrow keys; the buttons are out of the tab order (<code>tabindex="-1"</code>) because the keyboard already steps the value.',
      "Each button has a label that says what it does, and stepping fires <code>input</code> and <code>change</code> like typing would.",
    ],
  },
  {
    slug: "file-upload",
    title: "File upload",
    group: "Forms",
    summary:
      "A drop zone that is really a file input stretched over a label, so click and drop are native. enhance() adds the drag-over state and lists the chosen files.",
    js: "enhance",
    native: '<input type="file">',
    tokens: ["dropzone"],
    examples: [
      {
        name: "basic",
        title: "Drop zone",
        html: `
          <div>
            <label class="sn-dropzone">
              <input type="file" id="receipts" name="receipts" multiple accept="image/*,.pdf" aria-describedby="receipts-hint" />
              <span class="sn-dropzone-title">Drop receipts here, or <u>browse</u></span>
              <span class="sn-dropzone-hint" id="receipts-hint">PDF or images, up to 10 MB each</span>
            </label>
            <output class="sn-dropzone-files" for="receipts"></output>
          </div>`,
      },
    ],
    a11y: [
      "The real file input is focusable and named by the label's text, so keyboard and screen reader users get the native picker.",
      "Dropping replaces the selection, like the native input does; append in your own <code>change</code> handler if you need to.",
      "The file list is an <code>&lt;output&gt;</code> tied to the input with <code>for</code>.",
    ],
  },
  {
    slug: "tag-input",
    title: "Tag input",
    group: "Forms",
    summary:
      "Type and press Enter or comma to add a tag; Backspace removes the last one. Each tag posts with the form as a hidden input.",
    js: "enhance",
    tokens: ["tags", "field"],
    examples: [
      {
        name: "basic",
        title: "Tag input",
        html: `
          <div class="sn-field" style="max-inline-size: 420px">
            <label for="labels-input">Labels</label>
            <div class="sn-tags">
              <ul class="sn-tags-list" aria-label="Labels">
                <li class="sn-chip"><span>groceries</span><button type="button" data-remove aria-label="Remove groceries">×</button><input type="hidden" name="labels" value="groceries" /></li>
                <li class="sn-chip"><span>weekly</span><button type="button" data-remove aria-label="Remove weekly">×</button><input type="hidden" name="labels" value="weekly" /></li>
              </ul>
              <input class="sn-tags-input" id="labels-input" data-name="labels" placeholder="Add a label…" />
            </div>
          </div>`,
      },
    ],
    a11y: [
      "Focus stays in the text input while adding, and returns to it when a tag's remove button is used.",
      'Each remove button is named "Remove &lt;tag&gt;"; the tags are a labelled list, so their count is announced.',
      'Pasting "a, b, c" adds three tags at once.',
    ],
  },
  {
    slug: "combobox",
    title: "Combobox",
    group: "Forms",
    summary:
      "A text input with a filtered list of suggestions. Typing filters, arrows highlight, Enter chooses; focus never leaves the input.",
    js: "enhance",
    native: 'role="combobox"',
    tokens: ["listbox", "popover", "field"],
    examples: [
      {
        name: "basic",
        title: "Combobox",
        preview: "docs-preview--tall",
        html: `
          <div class="sn-field" style="max-inline-size: 280px">
            <label for="category">Category</label>
            <div class="sn-combobox">
              <input class="sn-input" id="category" role="combobox" aria-controls="category-list" aria-expanded="false" aria-autocomplete="list" autocomplete="off" />
              <div class="sn-popover sn-listbox" id="category-list" role="listbox" aria-label="Categories" popover="manual">
                <div role="option">Groceries</div>
                <div role="option">Transport</div>
                <div role="option">Eating out</div>
                <div role="option">Entertainment</div>
                <div role="option">Bills</div>
                <div role="option">Health</div>
                <div role="option">Shopping</div>
                <div role="option">Travel</div>
                <div role="option">Gifts</div>
                <div role="option">Savings</div>
                <p class="sn-listbox-empty">No matching category</p>
              </div>
            </div>
          </div>`,
      },
      {
        name: "groups",
        title: "Groups and keywords",
        note: "<code>data-keywords</code> matches words that are not shown: try “bank” or “card”.",
        preview: "docs-preview--tall",
        html: `
          <div class="sn-field" style="max-inline-size: 280px">
            <label for="account">Pay from</label>
            <div class="sn-combobox">
              <input class="sn-input" id="account" role="combobox" aria-controls="account-list" aria-expanded="false" aria-autocomplete="list" autocomplete="off" />
              <div class="sn-popover sn-listbox" id="account-list" role="listbox" aria-label="Accounts" popover="manual">
                <div role="group" aria-labelledby="acc-bank">
                  <p class="sn-listbox-label" id="acc-bank">Bank accounts</p>
                  <div role="option" data-value="Everyday" data-keywords="bank checking">Everyday <span class="sn-listbox-hint">$2,140</span></div>
                  <div role="option" data-value="Bills" data-keywords="bank">Bills <span class="sn-listbox-hint">$860</span></div>
                </div>
                <div role="group" aria-labelledby="acc-cards">
                  <p class="sn-listbox-label" id="acc-cards">Cards</p>
                  <div role="option" data-keywords="card credit visa">Visa ending 4242</div>
                  <div role="option" data-keywords="card debit" aria-disabled="true">Debit ending 0005 (frozen)</div>
                </div>
                <p class="sn-listbox-empty">No matching account</p>
              </div>
            </div>
          </div>`,
      },
    ],
    a11y: [
      "Focus stays in the input; <code>aria-activedescendant</code> tells screen readers which option is highlighted, and <code>aria-expanded</code> whether the list is open.",
      "Down or Up opens the list with every option; Esc closes it, and a second Esc clears the input.",
      "The input is filled with the option's <code>data-value</code>, or its text: set <code>data-value</code> when an option shows extra detail such as a balance.",
      'Options are matched on every typed word, in their text or <code>data-keywords</code>. For a short fixed list, a <a href="../select/">select</a> is simpler.',
    ],
  },
];
