# Vanilla

<!--
Usage snippets for the docs site's Vanilla view, one section per component: `## <slug>` for the
component's Usage section, `## <slug>/<example>` to replace the HTML under one of its examples.
Components with no section here need only @snootui/css and the markup from their examples.
-->

## toggle

```js
import { enhance } from "@snootui/core";

enhance(); // flips aria-pressed on .sn-toggle buttons; checkbox toggles need no JS
```

## accordion

```js
import { enhance } from "@snootui/core";

enhance(); // wires data-sn="accordion-all" buttons; the sections themselves are native <details>
```

## tabs

```js
import { enhance, selectTab } from "@snootui/core";

enhance(); // clicks and arrow keys for every data-sn="tabs" group, present or added later
selectTab(document.getElementById("tab-2")); // select one from script
```

## slider

```js
import { enhance } from "@snootui/core";

enhance(); // keeps --value in step with the input where the browser cannot fill the track
```

## toast

```js
import { toast } from "@snootui/core";

toast("Saved");
toast("Could not save", { tone: "error" }); // stays until dismissed
const handle = toast("Deleted", { action: { label: "Undo", onClick: restore } });
handle.dismiss();
```

## progress

```js
import { setProgress } from "@snootui/core";

setProgress(document.querySelector("#budget"), 62); // fill and aria-valuenow together
```

## dialog

```js
import { enhance } from "@snootui/core";

enhance(); // polyfills commandfor/command where the browser lacks invoker commands
document.getElementById("confirm").showModal(); // or open it from script
```

## menu

```js
import { enhance } from "@snootui/core";

enhance(); // arrows, type-ahead, Home/End and close-on-choose for every .sn-menu
```

## context-menu

```js
import { enhance } from "@snootui/core";

enhance(); // opens the menu named by data-sn-contextmenu at the pointer or on the menu key
```

## hover-card

```js
import { enhance } from "@snootui/core";

enhance(); // polyfills interestfor where the browser lacks it
```

## number-field

```js
import { enhance } from "@snootui/core";

enhance(); // [data-step] buttons in .sn-number call stepUp/stepDown and fire input + change
```

## copy-button

```js
import { enhance } from "@snootui/core";

enhance(); // [data-sn="copy"] copies data-copy, or the value/text of data-copy-from
```

## file-upload

```js
import { enhance } from "@snootui/core";

enhance(); // data-dragover on .sn-dropzone, and the chosen files in its <output for>
```

## tag-input

```js
import { enhance } from "@snootui/core";

enhance(); // Enter or comma adds, Backspace removes; one hidden input per tag
document.querySelector(".sn-tags-input").addEventListener("change", save);
```

## combobox

```js
import { enhance } from "@snootui/core";

enhance(); // filtering, highlight, Enter/click to choose; the input fires change when one is chosen
document.getElementById("category").addEventListener("change", (e) => save(e.target.value));
```

## command-palette

```js
import { enhance } from "@snootui/core";

enhance(); // ⌘K/Ctrl+K opens dialog.sn-command[data-hotkey="k"]; choosing an option clicks it
document.getElementById("palette").addEventListener("click", (e) => {
  if (e.target.closest('[role="option"]')?.textContent.startsWith("Export")) exportCsv();
});
```

## navigation-menu

```js
import { enhance } from "@snootui/core";

enhance(); // arrow keys and hover switching; the panels themselves are native popovers
```

## tree-view

```js
import { enhance } from "@snootui/core";

enhance(); // keyboard, roving tabindex, aria-expanded and aria-selected
document.querySelector(".sn-tree").addEventListener("click", (e) => open(e.target.closest("[role=treeitem]")));
```

## resizable

```js
import { enhance } from "@snootui/core";

enhance(); // drag and arrow keys; remember the size from the sn-resize event
document.addEventListener("sn-resize", (e) => localStorage.setItem("split", e.detail.value));
```
