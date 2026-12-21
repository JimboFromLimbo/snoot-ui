/**
 * The library's vocabulary: every class, data attribute and attribute value that means something.
 * Collected from the built CSS, the core behaviours and the docs examples, so graders can tell a
 * real `data-variant="danger"` from a hallucinated `data-variant="destructive"`.
 */
import { readdirSync } from "node:fs";
import { Window } from "happy-dom";
import { components, css, path, read } from "./corpus.ts";

export type Vocab = {
  classes: Set<string>;
  /** data-* name → the values seen for it (empty set: a boolean attribute or free text). */
  attrs: Map<string, Set<string>>;
  /** class → data-* name → values that class is documented or styled with. */
  classAttrs: Map<string, Map<string, Set<string>>>;
  themes: Set<string>;
};

/** Attributes the docs site uses for its own demos, not part of the library. */
const DEMO = /^data-demo/;

const add = <K, V>(map: Map<K, Set<V>>, key: K, value?: V) => {
  let set = map.get(key);
  if (!set) map.set(key, (set = new Set()));
  if (value !== undefined) set.add(value);
};

const addClassAttr = (v: Vocab, cls: string, attr: string, value?: string) => {
  let attrs = v.classAttrs.get(cls);
  if (!attrs) v.classAttrs.set(cls, (attrs = new Map()));
  add(attrs, attr, value);
};

export function parseHtml(html: string): Document {
  const window = new Window();
  return new window.DOMParser().parseFromString(html, "text/html") as unknown as Document;
}

let cached: Vocab | undefined;

export function vocab(): Vocab {
  if (cached) return cached;
  const v: Vocab = {
    classes: new Set(),
    attrs: new Map(),
    classAttrs: new Map(),
    themes: new Set(),
  };
  const source = css();

  for (const [, cls] of source.matchAll(/\.(sn-[a-z0-9-]+)/g)) v.classes.add(cls!);
  for (const [, name, value] of source.matchAll(/\[(data-[a-z-]+)(?:[~|^$*]?="?([^\]"]*)"?)?\]/g))
    add(v.attrs, name!, value || undefined);
  // `:where(.sn-button)[data-variant=danger]`: a modifier styled on one component.
  for (const [, cls, mods] of source.matchAll(/:where\(\.(sn-[a-z0-9-]+)\)((?:\[[^\]]+\])+)/g))
    for (const [, name, value] of mods!.matchAll(/\[(data-[a-z-]+)(?:="?([^\]"]*)"?)?\]/g))
      addClassAttr(v, cls!, name!, value || undefined);

  // Behaviours: data-sn="tabs" hooks and the attributes core reads or writes.
  const core = readdirSync(path("packages/core/dist"))
    .filter((f) => f.endsWith(".js"))
    .map((f) => read("packages/core/dist", f))
    .join("\n");
  for (const [, value] of core.matchAll(/data-sn="?([a-z-]+)/g)) add(v.attrs, "data-sn", value);
  for (const [, name] of core.matchAll(/"(data-[a-z-]+)"/g)) add(v.attrs, name!);
  for (const [, key] of core.matchAll(/dataset\["([a-zA-Z]+)"\]/g))
    add(v.attrs, `data-${key!.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`);

  // Themes: one file per shipped theme, plus the default.
  v.themes.add("default");
  for (const f of readdirSync(path("packages/css/dist/themes")))
    if (f.endsWith(".css")) v.themes.add(f.replace(/\.css$/, ""));
  for (const t of v.themes) add(v.attrs, "data-theme", t);

  // The docs examples are the reference markup: whatever they use is valid by definition. Their
  // values only join a set the library itself defines: a docs data-name="labels" is one example
  // of free text, not the only value allowed.
  const enumerated = new Set([...v.attrs].filter(([, set]) => set.size).map(([name]) => name));
  for (const doc of components)
    for (const ex of doc.examples) {
      for (const el of parseHtml(ex.html).querySelectorAll("*")) {
        const classes = [...el.classList].filter((c) => c.startsWith("sn-"));
        for (const c of classes) v.classes.add(c);
        for (const { name, value } of el.attributes) {
          if (!name.startsWith("data-") || DEMO.test(name)) continue;
          const known = enumerated.has(name) && value ? value : undefined;
          add(v.attrs, name, known);
          for (const c of classes) addClassAttr(v, c, name, known);
        }
      }
    }
  return (cached = v);
}

/** Export names of a package entry, read from its declaration file. */
export function exportsOf(pkg: string, entry = "index"): Set<string> {
  const names = new Set<string>();
  const dts = read("packages", pkg, "dist", `${entry}.d.ts`);
  for (const [, list] of dts.matchAll(/export\s*(?:type\s*)?\{([^}]*)\}/g))
    for (const part of list!.split(",")) {
      const name = part
        .trim()
        .split(/\s+as\s+/)
        .pop()
        ?.replace(/^type\s+/, "");
      if (name) names.add(name);
    }
  for (const [, name] of dts.matchAll(
    /export\s+(?:declare\s+)?(?:function|const|let|class|type|interface)\s+([A-Za-z0-9_$]+)/g,
  ))
    names.add(name!);
  return names;
}
