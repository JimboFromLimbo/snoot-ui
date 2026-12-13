import type { ComponentDoc } from "../types.ts";

export const actions: ComponentDoc[] = [
  {
    slug: "button",
    title: "Button",
    group: "Actions",
    summary:
      "The one control for actions. Press feedback is a transform and a shadow change, so it never causes layout.",
    js: "none",
    native: "<button>",
    tokens: ["button"],
    examples: [
      {
        name: "variants",
        title: "Variants",
        html: `
          <div class="sn-cluster">
            <button class="sn-button">Primary</button>
            <button class="sn-button" data-variant="secondary">Secondary</button>
            <button class="sn-button" data-variant="outline">Outline</button>
            <button class="sn-button" data-variant="accent">Accent</button>
            <button class="sn-button" data-variant="positive">Approve</button>
            <button class="sn-button" data-variant="danger">Delete</button>
            <button class="sn-button" data-variant="ghost">Skip</button>
            <button class="sn-button" data-variant="icon" aria-label="Close">✕</button>
          </div>`,
      },
      {
        name: "sizes-states",
        title: "Sizes and disabled",
        html: `
          <div class="sn-cluster">
            <button class="sn-button" data-size="large">Large</button>
            <button class="sn-button" data-size="compact">Compact</button>
            <button class="sn-button" data-variant="secondary" data-size="compact">Compact</button>
            <button class="sn-button" disabled>Disabled</button>
            <a class="sn-button" data-variant="secondary" href="#variants">A link styled as a button</a>
          </div>`,
      },
    ],
    react: `
      import { Button } from "@snootui/react";

      <Button>Save</Button>
      <Button variant="danger" compact>Delete</Button>
      <Button variant="positive" size="large">Approve</Button>
      <Button variant="icon" aria-label="Close">✕</Button>`,
    a11y: [
      "Use a real <code>&lt;button&gt;</code> for actions and <code>&lt;a&gt;</code> for navigation; both can carry <code>.sn-button</code>.",
      "Colour is not the only cue: say what a positive or danger button does in its label (Approve, Delete), not just OK.",
      'Icon buttons need an <code>aria-label</code>. The React Button defaults to <code>type="button"</code> so it never submits a form by accident.',
      '<code>aria-disabled="true"</code> styles a button as disabled while keeping it focusable, e.g. to explain why in a tooltip.',
    ],
  },
  {
    slug: "button-group",
    title: "Button group",
    group: "Actions",
    summary: "Related buttons joined into one control, with a single shared shadow.",
    js: "none",
    tokens: ["group"],
    examples: [
      {
        name: "horizontal",
        title: "Joined buttons",
        html: `
          <div class="sn-button-group" role="group" aria-label="Period">
            <button class="sn-button" data-variant="secondary" data-size="compact">Day</button>
            <button class="sn-button" data-variant="secondary" data-size="compact">Week</button>
            <button class="sn-button" data-variant="secondary" data-size="compact">Month</button>
          </div>`,
      },
      {
        name: "vertical",
        title: "Vertical",
        html: `
          <div class="sn-button-group" role="group" aria-label="Sort" data-orientation="vertical">
            <button class="sn-button" data-variant="secondary" data-size="compact">Newest</button>
            <button class="sn-button" data-variant="secondary" data-size="compact">Oldest</button>
            <button class="sn-button" data-variant="secondary" data-size="compact">Largest</button>
          </div>`,
      },
    ],
    react: `
      import { Button, ButtonGroup } from "@snootui/react";

      <ButtonGroup label="Period">
        <Button variant="secondary" compact>Day</Button>
        <Button variant="secondary" compact>Week</Button>
      </ButtonGroup>`,
    a11y: [
      'Give the group <code>role="group"</code> and an <code>aria-label</code> so screen readers announce what the buttons share.',
      "For one choice out of several, use Segmented (radios) instead: it carries the selection.",
    ],
  },
  {
    slug: "toggle",
    title: "Toggle",
    group: "Actions",
    summary:
      "A two-state button, such as Bold in a toolbar. Either a button with aria-pressed or a label around a native checkbox.",
    js: "enhance",
    native: 'aria-pressed / <input type="checkbox">',
    tokens: ["toggle"],
    examples: [
      {
        name: "pressed",
        title: "Toolbar toggles",
        note: "Buttons flip <code>aria-pressed</code> through <code>enhance()</code>. The checkbox version needs no JS and submits with a form.",
        html: `
          <div class="sn-cluster" role="toolbar" aria-label="Formatting">
            <button class="sn-toggle" aria-pressed="true" aria-label="Bold"><b>B</b></button>
            <button class="sn-toggle" aria-pressed="false" aria-label="Italic"><i>I</i></button>
            <label class="sn-toggle"><input type="checkbox" /> Show cents</label>
          </div>`,
      },
      {
        name: "group",
        title: "Toggle group",
        note: "Several on at once: the Segmented look with checkboxes instead of radios.",
        html: `
          <fieldset class="sn-segmented">
            <legend>Categories</legend>
            <label><input type="checkbox" checked />Food</label>
            <label><input type="checkbox" />Travel</label>
            <label><input type="checkbox" checked />Bills</label>
          </fieldset>`,
      },
    ],
    react: `
      import { Toggle, ToggleGroup } from "@snootui/react";

      <Toggle checked={cents} onChange={(e) => setCents(e.currentTarget.checked)}>Show cents</Toggle>
      <ToggleGroup
        label="Categories"
        name="cat"
        value={selected}
        onChange={setSelected}
        options={[{ value: "food", label: "Food" }, { value: "travel", label: "Travel" }]}
      />`,
    a11y: [
      "A toggle button keeps the same label in both states; <code>aria-pressed</code> carries the state.",
      'Wrap related toggles in <code>role="toolbar"</code> with an <code>aria-label</code>.',
    ],
  },
];
