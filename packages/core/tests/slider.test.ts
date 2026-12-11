import { describe, expect, it } from "vitest";
import { slider, sliderPercent } from "../src/slider";

const range = (attrs: Record<string, string>) => {
  const el = document.createElement("input");
  el.type = "range";
  el.className = "sn-slider";
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

describe("slider", () => {
  it("maps value onto 0–100 from min and max", () => {
    expect(sliderPercent(range({ min: "0", max: "200", value: "50" }))).toBe(25);
    expect(sliderPercent(range({ min: "10", max: "20", value: "15" }))).toBe(50);
    expect(sliderPercent(range({ value: "40" }))).toBe(40);
  });

  it("writes --value on input for .sn-slider only", () => {
    const root = document.createElement("div");
    document.body.append(root);
    const off = slider(root);
    const ours = range({ value: "30" });
    const plain = range({ value: "30" });
    plain.className = "";
    root.append(ours, plain);
    ours.value = "70";
    ours.dispatchEvent(new Event("input", { bubbles: true }));
    plain.dispatchEvent(new Event("input", { bubbles: true }));
    expect(ours.style.getPropertyValue("--value")).toBe("70");
    expect(plain.style.getPropertyValue("--value")).toBe("");
    off();
    root.remove();
  });
});
