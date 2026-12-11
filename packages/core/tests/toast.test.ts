import { afterEach, describe, expect, it, vi } from "vitest";
import { toast } from "../src/toast";

const liveText = (politeness: "polite" | "assertive") =>
  document.querySelector(`[aria-live="${politeness}"]`)?.textContent;

describe("toast", () => {
  afterEach(() => vi.useRealTimers());

  it("reuses one region and announces through live regions that already exist", () => {
    vi.useFakeTimers();
    const a = toast("Saved");
    const b = toast("Could not sync", { tone: "error" });
    expect(a.element.parentElement).toBe(b.element.parentElement);
    expect(document.querySelectorAll(".sn-toast-region")).toHaveLength(1);
    // The regions are new, so the first messages wait a beat before they are written.
    expect(liveText("polite")).toBe("");
    vi.advanceTimersByTime(150);
    expect(liveText("polite")).toBe("Saved");
    expect(liveText("assertive")).toBe("Could not sync");
    toast("Saved again");
    expect(liveText("polite")).toBe("Saved again");
  });

  it("keeps errors until dismissed and gives them a close button", () => {
    vi.useFakeTimers();
    const t = toast("Card declined", { tone: "error" });
    vi.advanceTimersByTime(60_000);
    expect(t.element.hasAttribute("data-closing")).toBe(false);
    t.element.querySelector<HTMLButtonElement>(".sn-toast-close")!.click();
    expect(t.element.hasAttribute("data-closing")).toBe(true);
  });

  it("removes itself after the duration even without transitionend", () => {
    vi.useFakeTimers();
    const t = toast("Bye", { duration: 100 });
    expect(t.element.querySelector(".sn-toast-close")).toBeNull();
    vi.advanceTimersByTime(100);
    expect(t.element.hasAttribute("data-closing")).toBe(true);
    vi.advanceTimersByTime(400);
    expect(t.element.isConnected).toBe(false);
  });

  it("pauses while the pointer is on it", () => {
    vi.useFakeTimers();
    const t = toast("Hold on", { duration: 1000 });
    vi.advanceTimersByTime(600);
    t.element.dispatchEvent(new Event("pointerover", { bubbles: true }));
    vi.advanceTimersByTime(5000);
    expect(t.element.hasAttribute("data-closing")).toBe(false);
    document.body.dispatchEvent(new Event("pointerover", { bubbles: true }));
    vi.advanceTimersByTime(399);
    expect(t.element.hasAttribute("data-closing")).toBe(false);
    vi.advanceTimersByTime(1);
    expect(t.element.hasAttribute("data-closing")).toBe(true);
  });

  it("runs the action and then leaves", () => {
    const onClick = vi.fn<() => void>();
    const t = toast("Deleted", { action: { label: "Undo", onClick } });
    const undo = t.element.querySelector<HTMLButtonElement>(".sn-toast-action")!;
    expect(undo.textContent).toBe("Undo");
    undo.click();
    expect(onClick).toHaveBeenCalledOnce();
    expect(t.element.hasAttribute("data-closing")).toBe(true);
  });

  it("caps how many are on screen", () => {
    const made = Array.from({ length: 5 }, (_, i) => toast(String(i), { duration: 0, max: 2 }));
    const closing = made.filter((t) => t.element.hasAttribute("data-closing"));
    expect(closing.map((t) => t.element.firstChild!.textContent)).toEqual(["0", "1", "2"]);
  });
});
