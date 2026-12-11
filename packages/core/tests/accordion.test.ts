import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { accordion } from "../src/accordion";

describe("accordion()", () => {
  let off: () => void;
  beforeEach(() => {
    document.body.innerHTML = `
      <button data-sn="accordion-all" aria-controls="faq" aria-expanded="false"
        data-expand="Expand all" data-collapse="Collapse all">Expand all</button>
      <div id="faq">
        <details class="sn-accordion" open><summary>A</summary><div>a</div></details>
        <details class="sn-accordion"><summary>B</summary><div>b</div></details>
      </div>`;
    off = accordion();
  });
  afterEach(() => off());

  const button = () => document.querySelector<HTMLButtonElement>("button")!;
  const all = () => [...document.querySelectorAll("details")].map((d) => d.open);

  it("opens every section, then closes them all", () => {
    button().click();
    expect(all()).toEqual([true, true]);
    expect(button().getAttribute("aria-expanded")).toBe("true");
    expect(button().textContent).toBe("Collapse all");
    button().click();
    expect(all()).toEqual([false, false]);
    expect(button().getAttribute("aria-expanded")).toBe("false");
    expect(button().textContent).toBe("Expand all");
  });

  it("follows sections toggled by hand", () => {
    const b = document.querySelectorAll("details")[1]!;
    b.open = true;
    b.dispatchEvent(new Event("toggle"));
    expect(button().getAttribute("aria-expanded")).toBe("true");
    expect(button().textContent).toBe("Collapse all");
  });
});
