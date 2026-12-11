import { dedent, highlight } from "../../render/html.ts";

/** A highlighted, copyable code block for guide pages. */
export const code = (src: string) =>
  `<div class="docs-code"><button class="sn-button docs-copy" data-variant="ghost" data-size="compact" data-copy aria-label="Copy code">Copy</button><pre tabindex="0"><code>${highlight(dedent(src))}</code></pre></div>`;
