/** Escape text for HTML content and attribute values. */
export const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Strip a template literal's common indentation and outer blank lines. */
export function dedent(s: string): string {
  const lines = s.replace(/^\n+|\s+$/g, "").split("\n");
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length));
  return lines.map((l) => l.slice(indent)).join("\n");
}

/** Demo-only hooks (data-demo-*) are wiring for this site, not part of the component's API. */
export const stripDemo = (s: string): string => s.replace(/\s+data-demo(-[\w-]+)?(="[^"]*")?/g, "");

const span = (cls: string, text: string) => `<span class="tk-${cls}">${esc(text)}</span>`;
const KEYWORDS = /\b(import|from|export|const|let|function|return|await|async|new)\b/g;

function text(t: string): string {
  // Strings and keywords in code outside tags (JS, CSS, JSX expressions).
  let out = "";
  let last = 0;
  for (const m of t.matchAll(/("[^"\n]*"|'[^'\n]*'|`[^`]*`|\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g)) {
    out += esc(t.slice(last, m.index)).replace(KEYWORDS, '<span class="tk-key">$1</span>');
    out += span(m[0].startsWith("/") ? "com" : "str", m[0]);
    last = m.index! + m[0].length;
  }
  return out + esc(t.slice(last)).replace(KEYWORDS, '<span class="tk-key">$1</span>');
}

function tag(t: string): string {
  const m = t.match(/^(<\/?)([\w.-]+)([\s\S]*?)(\/?>)$/);
  if (!m) return esc(t);
  const [, open, name, attrs, close] = m;
  const a = attrs!.replace(
    /([\w:.@-]+)(=)("[^"]*"|'[^']*'|\{[^}]*\})?|([^\w]+)/g,
    (_all, n?: string, eq?: string, v?: string, other?: string) =>
      other !== undefined
        ? esc(other)
        : span("attr", n!) + (eq ? esc(eq) : "") + (v ? span("str", v) : ""),
  );
  return esc(open!) + span("tag", name!) + a + esc(close!);
}

/** What a snippet is written in, for the label above it. */
function langOf(code: string): string {
  if (/^\s*(pnpm|npm|npx|yarn) /m.test(code)) return "Shell";
  if (/^\s*import\b[\s\S]*<[A-Z]/.test(code) || /^\s*<[A-Z]/.test(code)) return "React";
  if (/^\s*</.test(code)) return "HTML";
  if (/^\s*[.#:][\w-]*[^{]*\{/.test(code)) return "CSS";
  return "JavaScript";
}

/** A highlighted code block with a bar holding its language and a Copy button. */
export function codeBlock(code: string, lang = langOf(code), attrs = ""): string {
  return `<div class="docs-code"${attrs}><div class="docs-code-bar"><span>${esc(lang)}</span><button class="sn-button" data-variant="ghost" data-size="compact" data-copy aria-label="Copy ${esc(lang)} code">Copy</button></div><pre tabindex="0"><code>${highlight(code)}</code></pre></div>`;
}

/**
 * Best-effort highlighting for HTML, JSX and TS snippets. Escaping is always correct; colour is
 * a bonus: anything the patterns miss is shown as plain text.
 */
function highlight(code: string): string {
  let out = "";
  let last = 0;
  const re = /<!--[\s\S]*?-->|<\/?[A-Za-z][\w.-]*(?:\s(?:[^<>{}]|\{[^{}]*\})*)?\/?>/g;
  for (const m of code.matchAll(re)) {
    out += text(code.slice(last, m.index));
    out += m[0].startsWith("<!--") ? span("com", m[0]) : tag(m[0]);
    last = m.index! + m[0].length;
  }
  return out + text(code.slice(last));
}
