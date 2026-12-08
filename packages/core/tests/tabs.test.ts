import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextTabIndex, tabs } from "../src/tabs";

describe("nextTabIndex", () => {
  it("wraps arrows and jumps with Home/End", () => {
    expect(nextTabIndex("ArrowRight", 2, 3)).toBe(0);
    expect(nextTabIndex("ArrowLeft", 0, 3)).toBe(2);
    expect(nextTabIndex("Home", 2, 3)).toBe(0);
    expect(nextTabIndex("End", 0, 3)).toBe(2);
    expect(nextTabIndex("ArrowDown", 0, 3)).toBeNull();
    expect(nextTabIndex("ArrowDown", 0, 3, "vertical")).toBe(1);
  });
});

describe("tabs()", () => {
  let off: () => void;
  beforeEach(() => {
    document.body.innerHTML = `
      <div data-ui="tabs" class="ui-tabs">
        <div role="tablist">
          <button role="tab" id="t1" aria-selected="true" aria-controls="p1">One</button>
          <button role="tab" id="t2" aria-selected="false" aria-controls="p2" tabindex="-1">Two</button>
        </div>
        <div role="tabpanel" id="p1">1</div>
        <div role="tabpanel" id="p2" hidden>2</div>
      </div>`;
    off = tabs();
  });
  afterEach(() => off());

  const $ = (id: string) => document.getElementById(id)!;

  it("selects on click and swaps panels", () => {
    const change = vi.fn<(event: Event) => void>();
    document.addEventListener("ui:tabchange", change);
    $("t2").click();
    expect($("t2").getAttribute("aria-selected")).toBe("true");
    expect($("t1").getAttribute("aria-selected")).toBe("false");
    expect($("p1").hidden).toBe(true);
    expect($("p2").hidden).toBe(false);
    expect(change).toHaveBeenCalledOnce();
    document.removeEventListener("ui:tabchange", change);
  });

  it("moves focus and selection with arrow keys (roving tabindex)", () => {
    $("t1").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(document.activeElement).toBe($("t2"));
    expect($("t2").tabIndex).toBe(0);
    expect($("t1").tabIndex).toBe(-1);
  });

  it("stops after dispose", () => {
    off();
    $("t2").click();
    expect($("t2").getAttribute("aria-selected")).toBe("false");
  });
});
