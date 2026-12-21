import { describe, expect, it } from "vitest";
import { components } from "../src/corpus.ts";
import { checkImports, errorCount, extractHtml, inspect, parseHtml } from "../src/grade.ts";
import { promptOf, TASKS } from "../src/tasks.ts";
import { REFERENCE } from "./reference.ts";

describe("graders", () => {
  // The docs are the reference markup: if a grader flags them, the grader (or the docs) is wrong.
  for (const doc of components)
    for (const ex of doc.examples)
      it(`accepts docs example ${doc.slug}/${ex.name}`, () => {
        const i = inspect(parseHtml(ex.html));
        // data-demo-* drive the docs site's own demo buttons; they are not library API.
        i.unknownAttrs = i.unknownAttrs.filter((a) => !a.startsWith("data-demo"));
        expect({ ...i, foreignClasses: [], customCssBytes: 0 }).toEqual({
          unknownClasses: [],
          foreignClasses: [],
          unknownAttrs: [],
          invalidValues: [],
          brokenRefs: [],
          duplicateIds: [],
          unlabelled: [],
          unknownImports: [],
          customCssBytes: 0,
        });
      });

  it("catches hallucinated classes, attributes, values, references and imports", () => {
    const i = inspect(
      parseHtml(`
        <button class="sn-button sn-btn-primary" data-variant="destructive" data-loading commandfor="nope">Go</button>
        <input type="text" />
        <script type="module">import { enhance, showToast } from "@snootui/core";</script>`),
    );
    expect(i.unknownClasses).toEqual(["sn-btn-primary"]);
    expect(i.invalidValues).toEqual(['data-variant="destructive"']);
    expect(i.unknownAttrs).toEqual(["data-loading"]);
    expect(i.brokenRefs).toEqual(["commandfor=nope"]);
    expect(i.unlabelled).toHaveLength(1);
    expect(i.unknownImports).toEqual(["@snootui/core#showToast"]);
    expect(errorCount(i)).toBe(6);
  });

  it("checks values per component", () => {
    // data-tone="hero" is a card tone, not an alert tone.
    expect(
      inspect(parseHtml('<div class="sn-alert" data-tone="hero"></div>')).invalidValues,
    ).toEqual(['data-tone="hero"']);
    expect(
      inspect(parseHtml('<div class="sn-card" data-tone="hero"></div>')).invalidValues,
    ).toEqual([]);
  });

  it("accepts attributes core reads through dataset, and free-text values the docs do not use", () => {
    const i = inspect(
      parseHtml(`
        <button class="sn-button" data-sn="copy" data-copy="abc">Copy</button>
        <input class="sn-tags-input" data-name="categories" aria-label="Categories" />
        <div data-sn-contextmenu="file-menu"></div>`),
    );
    expect(i.unknownAttrs).toEqual([]);
    expect(i.invalidValues).toEqual([]);
  });

  it("resolves imports from subpath entries", () => {
    expect(checkImports('import { toast } from "@snootui/core/toast";')).toEqual([]);
    expect(checkImports('import { Button } from "@snootui/react";')).toEqual([]);
    expect(checkImports('import { x } from "@snootui/nope";')).toEqual(["@snootui/nope"]);
  });

  it("extracts fenced code and wraps JS fences in a script", () => {
    const html = extractHtml('Here:\n```html\n<p>hi</p>\n```\nand\n```js\ntoast("Saved")\n```');
    expect(html).toBe('<p>hi</p>\n\n<script type="module">toast("Saved")\n</script>');
  });
});

describe("tasks", () => {
  it("every task has a reference answer", () => {
    expect(Object.keys(REFERENCE).sort()).toEqual(TASKS.map((t) => t.id).sort());
  });

  // A correct answer must score 100% with no errors, or the task's checks are too strict.
  for (const task of TASKS)
    it(`reference answer for ${task.id} passes every check`, () => {
      const doc = parseHtml(REFERENCE[task.id]!);
      expect(task.checks.filter((c) => !c.pass(doc)).map((c) => c.name)).toEqual([]);
      const i = inspect(doc);
      expect(i).toMatchObject({
        unknownClasses: [],
        unknownAttrs: [],
        invalidValues: [],
        brokenRefs: [],
        duplicateIds: [],
        unlabelled: [],
        unknownImports: [],
      });
    });

  // An empty answer must fail every check, or the check tests nothing.
  for (const task of TASKS)
    it(`an empty answer fails every check of ${task.id}`, () => {
      const doc = parseHtml("<p>Sorry.</p>");
      expect(task.checks.filter((c) => c.pass(doc)).map((c) => c.name)).toEqual(
        task.checks
          .filter(
            (c) =>
              c.name === "no JavaScript" ||
              c.name.startsWith("no hand-rolled") ||
              c.name.startsWith("theme and colour"),
          )
          .map((c) => c.name),
      );
    });

  // Same idea for edits: handing the starting markup back is not an answer.
  for (const task of TASKS.filter((t) => t.start))
    it(`returning ${task.id} untouched does not pass`, () => {
      const doc = parseHtml(task.start!);
      expect(task.checks.every((c) => c.pass(doc))).toBe(false);
      expect(promptOf(task)).toContain(task.start!.trim());
    });

  it("prompts never name a class, unless they hand over markup to edit", () => {
    expect(TASKS.filter((t) => /\bsn-|data-/.test(t.prompt)).map((t) => t.id)).toEqual([]);
  });
});
