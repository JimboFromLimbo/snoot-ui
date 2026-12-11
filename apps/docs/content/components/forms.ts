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
    react: `
      import { Field } from "@snootui/react";

      <Field label="Email address" hint="We never share it.">
        <input type="email" required />
      </Field>
      <Field label="Promo code" optional>
        <input />
      </Field>`,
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
    react: `
      import { InputGroup } from "@snootui/react";

      <InputGroup prefix={<span aria-hidden="true">$</span>} suffix={<span>USD</span>} aria-label="Amount" />`,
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
    react: `
      import { Field, Select } from "@snootui/react";

      <Select aria-label="Sort by"><option>Newest first</option></Select>`,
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
    react: `
      import { Checkbox, ChoiceGroup, Radio } from "@snootui/react";

      <ChoiceGroup legend="Plan">
        <Radio name="plan" value="m" label="Monthly" defaultChecked />
        <Radio name="plan" value="y" label="Yearly" />
      </ChoiceGroup>
      <Checkbox label="Large purchases" defaultChecked />`,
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
    react: `
      import { Switch } from "@snootui/react";

      <label className="sn-choice"><Switch defaultChecked /> Notifications</label>`,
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
    react: `
      import { Segmented } from "@snootui/react";

      <Segmented
        label="Range"
        name="range"
        defaultValue="m"
        options={[{ value: "w", label: "Week" }, { value: "m", label: "Month" }]}
      />`,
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
    react: `
      import { Slider } from "@snootui/react";

      <Slider min={0} max={50} defaultValue={20} aria-label="Savings rate" />`,
    a11y: [
      "Arrow keys, Page Up/Down and Home/End work natively. Name it with a label or <code>aria-label</code>.",
    ],
  },
];
