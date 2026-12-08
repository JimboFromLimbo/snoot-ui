import { afterEach, describe, expect, it, vi } from "vitest";
import { toast } from "../src/toast";

describe("toast", () => {
  afterEach(() => vi.useRealTimers());

  it("reuses one region and picks the live-region role by tone", () => {
    const a = toast("Saved");
    const b = toast("Could not sync", { tone: "error" });
    expect(a.element.parentElement).toBe(b.element.parentElement);
    expect(document.querySelectorAll(".ui-toast-region")).toHaveLength(1);
    expect(a.element.getAttribute("role")).toBe("status");
    expect(b.element.getAttribute("role")).toBe("alert");
  });

  it("removes itself after the duration even without transitionend", () => {
    vi.useFakeTimers();
    const t = toast("Bye", { duration: 100 });
    vi.advanceTimersByTime(100);
    expect(t.element.hasAttribute("data-closing")).toBe(true);
    vi.advanceTimersByTime(400);
    expect(t.element.isConnected).toBe(false);
  });

  it("caps how many are on screen", () => {
    const made = Array.from({ length: 5 }, (_, i) => toast(String(i), { duration: 0, max: 2 }));
    const closing = made.filter((t) => t.element.hasAttribute("data-closing"));
    expect(closing.map((t) => t.element.textContent)).toEqual(["0", "1", "2"]);
  });
});
