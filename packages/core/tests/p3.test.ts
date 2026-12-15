import { afterEach, describe, expect, it } from "vitest";
import { combobox, filterOptions, matches, optionValue } from "../src/combobox";
import { setSplit, split } from "../src/split";
import { tree, visibleItems } from "../src/tree";

const mount = (html: string) => {
  document.body.innerHTML = html;
};
const key = (el: Element, k: string) =>
  el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const type = (input: HTMLInputElement, text: string) => {
  input.value = text;
  input.dispatchEvent(new Event("input", { bubbles: true }));
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe("combobox matching", () => {
  it("matches every word against text and keywords", () => {
    mount(`<div role="option" data-keywords="credit card">Visa 4242</div>`);
    const o = document.querySelector("[role=option]")!;
    expect(matches(o, "visa")).toBe(true);
    expect(matches(o, "card 42")).toBe(true);
    expect(matches(o, "debit")).toBe(false);
    expect(optionValue(o)).toBe("Visa 4242");
  });

  it("hides non-matching options and counts the rest", () => {
    mount(`<div id="l"><div role="option">Travel</div><div role="option">Transport</div>
      <div role="option">Bills</div></div>`);
    const list = document.getElementById("l")!;
    expect(filterOptions(list, "tra")).toBe(2);
    expect(list.querySelectorAll("[hidden]")).toHaveLength(1);
    expect(filterOptions(list, "")).toBe(3);
  });
});

describe("combobox with an inline list (palette)", () => {
  it("highlights the first match, moves with arrows, Enter clicks the option", () => {
    mount(`<dialog class="sn-command" open><input role="combobox" aria-controls="l">
      <div id="l" role="listbox"><div role="option">Overview</div>
      <div role="option">Export to CSV</div><div role="option">Export to PDF</div></div></dialog>`);
    const off = combobox();
    const input = document.querySelector<HTMLInputElement>("input")!;
    const clicked: string[] = [];
    document.addEventListener("click", (e) => clicked.push((e.target as Element).textContent!));
    type(input, "exp");
    const active = () => document.getElementById(input.getAttribute("aria-activedescendant")!);
    expect(active()?.textContent).toBe("Export to CSV");
    key(input, "ArrowDown");
    expect(active()?.textContent).toBe("Export to PDF");
    key(input, "ArrowDown"); // wraps
    expect(active()?.textContent).toBe("Export to CSV");
    expect(key(input, "Enter")).toBe(false);
    expect(clicked).toEqual(["Export to CSV"]);
    expect(document.querySelector("dialog")!.open).toBe(false);
    expect(active()?.getAttribute("aria-selected")).toBe("true");
    off();
  });
});

describe("tree", () => {
  const html = `<ul role="tree">
    <li role="treeitem" id="a" aria-expanded="true" tabindex="0"><span class="sn-tree-label">Alpha</span>
      <ul role="group"><li role="treeitem" id="a1" tabindex="-1"><span class="sn-tree-label">One</span></li></ul></li>
    <li role="treeitem" id="b" aria-expanded="false" tabindex="-1"><span class="sn-tree-label">Beta</span>
      <ul role="group"><li role="treeitem" id="b1" tabindex="-1"><span class="sn-tree-label">Two</span></li></ul></li>
    <li role="treeitem" id="c" tabindex="-1"><span class="sn-tree-label">Gamma</span></li></ul>`;

  it("lists only items outside collapsed branches", () => {
    mount(html);
    expect(visibleItems(document.querySelector("[role=tree]")!).map((i) => i.id)).toEqual([
      "a",
      "a1",
      "b",
      "c",
    ]);
  });

  it("walks, opens, closes and selects from the keyboard with one tab stop", () => {
    mount(html);
    const off = tree();
    const $ = (id: string) => document.getElementById(id)!;
    $("a").focus();
    key($("a"), "ArrowDown");
    expect(document.activeElement).toBe($("a1"));
    key($("a1"), "ArrowLeft"); // leaf: step out to the parent
    expect(document.activeElement).toBe($("a"));
    key($("a"), "ArrowLeft"); // expanded: close
    expect($("a").getAttribute("aria-expanded")).toBe("false");
    key($("a"), "ArrowDown");
    expect(document.activeElement).toBe($("b"));
    key($("b"), "ArrowRight"); // closed: open
    expect($("b").getAttribute("aria-expanded")).toBe("true");
    key($("b"), "ArrowRight"); // open: enter
    expect(document.activeElement).toBe($("b1"));
    key($("b1"), "g"); // type-ahead
    expect(document.activeElement).toBe($("c"));
    key($("c"), "Enter");
    expect($("c").getAttribute("aria-selected")).toBe("true");
    expect(document.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
    off();
  });
});

describe("split", () => {
  it("clamps, writes --split and aria-valuenow, and steps from the keyboard", () => {
    mount(`<div class="sn-split"><div></div><div role="separator" tabindex="0"
      aria-valuenow="30" aria-valuemin="20" aria-valuemax="70"></div><div></div></div>`);
    const handle = document.querySelector<HTMLElement>("[role=separator]")!;
    expect(setSplit(handle, 95)).toBe(70);
    expect(handle.parentElement!.style.getPropertyValue("--split")).toBe("70%");
    expect(handle.getAttribute("aria-valuenow")).toBe("70");
    const off = split();
    const sizes: number[] = [];
    document.addEventListener("sn-resize", (e) => sizes.push((e as CustomEvent).detail.value));
    key(handle, "ArrowLeft");
    key(handle, "Home");
    expect(sizes).toEqual([65, 20]);
    off();
  });
});
