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
