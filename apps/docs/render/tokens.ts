import components from "@snootui/tokens/components.json" with { type: "json" };
import { esc } from "./html.ts";

// "$description" is the only non-component key, and no page asks for it.
const manifest = components as unknown as Record<string, Record<string, string>>;

/** A table of the theme tokens a component reads, straight from components.json. */
export function tokenTable(keys: string[]): string {
  const rows = keys.flatMap((k) =>
    Object.entries(manifest[k] ?? {}).map(
      ([name, value]) =>
        `<tr><td><code>--sn-${esc(k)}-${esc(name)}</code></td><td><code>${esc(value)}</code></td></tr>`,
    ),
  );
  if (!rows.length) return "";
  return `<div class="sn-table-wrap"><table class="sn-table docs-tokens" data-density="compact">
<thead><tr><th scope="col">Token</th><th scope="col">Default</th></tr></thead>
<tbody>${rows.join("")}</tbody></table></div>`;
}

export const hasTokens = (keys: string[]) => keys.some((k) => manifest[k]);
