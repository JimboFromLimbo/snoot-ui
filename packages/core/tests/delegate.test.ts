import { describe, expect, it, vi } from "vitest";
import { on } from "../src/delegate";

describe("on", () => {
  it("adds one real listener per root and type, however many handlers", () => {
    const root = document.createElement("div");
    const spy = vi.spyOn(root, "addEventListener");
    const offs = Array.from({ length: 50 }, () => on("click", () => {}, root));
    expect(spy).toHaveBeenCalledTimes(1);
    const remove = vi.spyOn(root, "removeEventListener");
    offs.forEach((off) => off());
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it("reaches elements added after registration", () => {
    const root = document.createElement("div");
    document.body.append(root);
    const seen: string[] = [];
    const off = on("click", (e) => seen.push((e.target as HTMLElement).id), root);
    const late = Object.assign(document.createElement("button"), { id: "late" });
    root.append(late);
    late.click();
    expect(seen).toEqual(["late"]);
    off();
    root.remove();
  });
});
