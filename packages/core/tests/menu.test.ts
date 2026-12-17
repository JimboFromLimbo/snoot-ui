import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { on } from "../src/delegate";
import { interest } from "../src/interest";
import { menu, menuItems, typeahead } from "../src/menu";
import { toggle } from "../src/toggle";

/** happy-dom has no popover API: give an element a fake one that tracks open state. */
function fakePopover(el: HTMLElement) {
  let open = false;
  const show = vi.fn<(options?: unknown) => void>(() => {
    open = true;
  });
  const hide = vi.fn<() => void>(() => {
    open = false;
  });
  Object.assign(el, { showPopover: show, hidePopover: hide });
  const matches = el.matches.bind(el);
  Object.assign(el, { matches: (s: string) => (s === ":popover-open" ? open : matches(s)) });
  return { show, hide, isOpen: () => open };
}

const key = (el: Element, k: string) =>
  el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

let root: HTMLElement;
beforeEach(() => {
  root = document.createElement("div");
  root.innerHTML = `
    <button id="t" aria-haspopup="menu" popovertarget="m">Actions</button>
    <div id="m" role="menu" popover>
      <button role="menuitem">Rename</button>
      <button role="menuitem" disabled>Move</button>
      <button role="menuitem">Duplicate</button>
      <button role="menuitemcheckbox" aria-checked="false" data-keep-open>Pin</button>
      <div role="group">
        <button role="menuitemradio" aria-checked="true">List</button>
        <button role="menuitemradio" aria-checked="false">Grid</button>
      </div>
      <button role="menuitem">Delete</button>
    </div>
    <div id="area" data-sn-contextmenu="m">Right-click me</div>
    <button class="sn-toggle" aria-pressed="false">B</button>`;
  document.body.append(root);
});
afterEach(() => root.remove());

const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
const item = (name: string) =>
  [...root.querySelectorAll<HTMLElement>('[role^="menuitem"]')].find(
    (b) => b.textContent === name,
  )!;

describe("menu helpers", () => {
  it("menuItems skips disabled items", () => {
    expect(menuItems($("#m")).map((b) => b.textContent)).not.toContain("Move");
  });

  it("typeahead finds the next match after the current item and wraps", () => {
    const labels = ["Rename", "Duplicate", "Delete", "Pin"];
    expect(typeahead(labels, 1, "d")).toBe(2);
    expect(typeahead(labels, 2, "D")).toBe(1);
    expect(typeahead(labels, 0, "x")).toBe(-1);
  });
});

describe("menu behaviour", () => {
  it("focuses the first item when the menu opens (toggle seen in capture phase)", () => {
    const off = menu(root);
    const toggleEvent = Object.assign(new Event("toggle"), { newState: "open" });
    $("#m").dispatchEvent(toggleEvent);
    expect(document.activeElement).toBe(item("Rename"));
    off();
  });

  it("arrow keys skip disabled items and wrap; Home/End jump", () => {
    const off = menu(root);
    item("Rename").focus();
    key(item("Rename"), "ArrowDown");
    expect(document.activeElement).toBe(item("Duplicate"));
    key(item("Duplicate"), "End");
    expect(document.activeElement).toBe(item("Delete"));
    key(item("Delete"), "ArrowDown");
    expect(document.activeElement).toBe(item("Rename"));
    key(item("Rename"), "ArrowUp");
    expect(document.activeElement).toBe(item("Delete"));
    off();
  });

  it("type-ahead focuses the next item starting with the key", () => {
    const off = menu(root);
    item("Rename").focus();
    key(item("Rename"), "d");
    expect(document.activeElement).toBe(item("Duplicate"));
    key(item("Duplicate"), "d");
    expect(document.activeElement).toBe(item("Delete"));
    off();
  });

  it("Tab closes the menu", () => {
    const pop = fakePopover($("#m"));
    pop.show();
    const off = menu(root);
    key(item("Rename"), "Tab");
    expect(pop.isOpen()).toBe(false);
    off();
  });

  it("choosing an item closes the menu; checkable items update aria-checked", () => {
    const pop = fakePopover($("#m"));
    const off = menu(root);
    pop.show();
    item("Pin").click();
    expect(item("Pin").getAttribute("aria-checked")).toBe("true");
    expect(pop.isOpen()).toBe(true); // data-keep-open
    item("Grid").click();
    expect(item("Grid").getAttribute("aria-checked")).toBe("true");
    expect(item("List").getAttribute("aria-checked")).toBe("false");
    expect(pop.isOpen()).toBe(false);
    off();
  });

  it("ArrowDown on a closed menu button opens it", () => {
    fakePopover($("#m"));
    const off = menu(root);
    const click = vi.spyOn($("#t"), "click");
    key($("#t"), "ArrowDown");
    expect(click).toHaveBeenCalledOnce();
    off();
  });

  it("a context menu opens at the pointer and stays on screen", () => {
    const pop = fakePopover($("#m"));
    $("#m").getBoundingClientRect = () => ({ width: 200, height: 100 }) as DOMRect;
    const html = document.documentElement;
    Object.defineProperty(html, "clientWidth", { configurable: true, value: 1024 });
    Object.defineProperty(html, "clientHeight", { configurable: true, value: 768 });
    const off = menu(root);
    const event = new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: 30,
      clientY: 40,
    });
    $("#area").dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(pop.show).toHaveBeenCalledOnce();
    expect($("#m").hasAttribute("data-at-pointer")).toBe(true);
    expect($("#m").style.getPropertyValue("--x")).toBe("30px");
    expect($("#m").style.getPropertyValue("--y")).toBe("40px");
    // Near the bottom-right corner it is pulled back inside the viewport.
    $("#area").dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, clientX: 1000, clientY: 760 }),
    );
    expect($("#m").style.getPropertyValue("--x")).toBe("816px");
    expect($("#m").style.getPropertyValue("--y")).toBe("660px");
    off();
  });
});

describe("toggle", () => {
  it("flips aria-pressed on click", () => {
    const off = toggle(root);
    $(".sn-toggle").click();
    expect($(".sn-toggle").getAttribute("aria-pressed")).toBe("true");
    $(".sn-toggle").click();
    expect($(".sn-toggle").getAttribute("aria-pressed")).toBe("false");
    off();
  });
});

describe("interest (hover card polyfill)", () => {
  it("shows after the rest delay, anchored to the invoker, and hides after leaving", () => {
    vi.useFakeTimers();
    root.insertAdjacentHTML(
      "beforeend",
      `<a id="inv" href="#" interestfor="card">Ada</a><div id="card" popover>Card</div>`,
    );
    const pop = fakePopover($("#card"));
    const off = interest(root);
    $("#inv").dispatchEvent(new Event("pointerover", { bubbles: true }));
    vi.advanceTimersByTime(499);
    expect(pop.show).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(pop.show).toHaveBeenCalledWith({ source: $("#inv") });
    // Moving from the invoker into the card keeps it open.
    $("#inv").dispatchEvent(
      new MouseEvent("pointerout", { bubbles: true, relatedTarget: $("#card") }),
    );
    vi.advanceTimersByTime(300);
    expect(pop.isOpen()).toBe(true);
    $("#card").dispatchEvent(
      new MouseEvent("pointerout", { bubbles: true, relatedTarget: document.body }),
    );
    vi.advanceTimersByTime(250);
    expect(pop.isOpen()).toBe(false);
    off();
    vi.useRealTimers();
  });
});

describe("on() capture", () => {
  it("reaches non-bubbling events with one listener per phase", () => {
    const seen: string[] = [];
    const offA = on("toggle", () => seen.push("capture"), root, true);
    const offB = on("toggle", () => seen.push("bubble"), root);
    $("#m").dispatchEvent(new Event("toggle"));
    expect(seen).toEqual(["capture"]);
    offA();
    offB();
  });
});
