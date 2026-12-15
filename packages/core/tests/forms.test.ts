import { afterEach, describe, expect, it, vi } from "vitest";
import { copy, copySource } from "../src/copy";
import { dropzone, formatBytes } from "../src/dropzone";
import { number, stepNumber } from "../src/number";
import { splitTags, tagAction, tags } from "../src/tags";

const mount = (html: string) => {
  document.body.innerHTML = html;
  return document.body;
};
const key = (el: Element, k: string) =>
  el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("number", () => {
  it("steps by the input's step, clamps at max and fires input and change", () => {
    mount(`<div class="sn-number"><button data-step="-1"></button>
      <input type="number" value="8" step="2" max="10"><button data-step="1"></button></div>`);
    const off = number();
    const input = document.querySelector("input")!;
    const events: string[] = [];
    input.addEventListener("input", () => events.push("input"));
    input.addEventListener("change", () => events.push("change"));
    const [down, up] = document.querySelectorAll("button");
    up!.click();
    expect(input.value).toBe("10");
    expect(events).toEqual(["input", "change"]);
    up!.click();
    expect(input.value).toBe("10");
    expect(events).toHaveLength(2); // no change, no events
    down!.click();
    expect(input.value).toBe("8");
    off();
  });

  it("leaves disabled and read-only inputs alone", () => {
    mount(`<input type="number" value="1" readonly>`);
    expect(stepNumber(document.querySelector("input")!, 1)).toBe(false);
  });
});

describe("copy", () => {
  it("reads data-copy, or the value or text of data-copy-from", () => {
    mount(`<input id="key" value="sk_123"><code id="cmd">pnpm add</code>
      <button id="a" data-copy="hi"></button><button id="b" data-copy-from="#key"></button>
      <button id="c" data-copy-from="#cmd"></button>`);
    const get = (id: string) => copySource(document.getElementById(id)!);
    expect([get("a"), get("b"), get("c")]).toEqual(["hi", "sk_123", "pnpm add"]);
  });

  it("writes to the clipboard and shows Copied for two seconds", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    mount(`<button data-sn="copy" data-copy="abc">Copy</button>`);
    const off = copy();
    const button = document.querySelector("button")!;
    button.click();
    await vi.waitFor(() => expect(button.dataset["state"]).toBe("copied"));
    expect(writeText).toHaveBeenCalledWith("abc");
    expect(button.textContent).toBe("Copied");
    vi.advanceTimersByTime(2000);
    expect(button.textContent).toBe("Copy");
    expect(button.dataset["state"]).toBeUndefined();
    off();
  });
});

describe("dropzone", () => {
  it("marks drag-over and lists chosen files", () => {
    mount(`<label class="sn-dropzone"><input type="file" id="f" multiple></label>
      <output class="sn-dropzone-files" for="f"></output>`);
    const off = dropzone();
    const zone = document.querySelector(".sn-dropzone")!;
    const input = document.querySelector("input")!;
    input.dispatchEvent(new Event("dragenter", { bubbles: true }));
    expect(zone.hasAttribute("data-dragover")).toBe(true);
    input.dispatchEvent(new Event("dragleave", { bubbles: true }));
    expect(zone.hasAttribute("data-dragover")).toBe(false);
    const file = new File(["x".repeat(2048)], "receipt.pdf");
    Object.defineProperty(input, "files", { value: [file] });
    input.dispatchEvent(new Event("change", { bubbles: true }));
    expect(document.querySelector("output")!.textContent).toBe("receipt.pdf · 2 KB");
    off();
  });

  it("formats sizes", () => {
    expect([formatBytes(512), formatBytes(120 * 1024), formatBytes(2.1 * 1024 * 1024)]).toEqual([
      "512 B",
      "120 KB",
      "2.1 MB",
    ]);
  });
});

describe("tags", () => {
  it("shares its key rules and splitting", () => {
    expect(tagAction("Enter", "food")).toBe("add");
    expect(tagAction(",", "  ")).toBeNull();
    expect(tagAction("Backspace", "")).toBe("pop");
    expect(tagAction("Backspace", "a")).toBeNull();
    expect(splitTags(" a, b ,,\nc")).toEqual(["a", "b", "c"]);
  });

  it("adds on Enter, dedupes, removes with Backspace and the remove button", () => {
    mount(`<div class="sn-tags"><ul class="sn-tags-list"></ul>
      <input class="sn-tags-input" data-name="labels"></div>`);
    const off = tags();
    const input = document.querySelector<HTMLInputElement>(".sn-tags-input")!;
    const values = () =>
      Array.from(document.querySelectorAll<HTMLInputElement>("input[type=hidden]"), (i) => [
        i.name,
        i.value,
      ]);
    let changes = 0;
    input.addEventListener("change", () => changes++);
    input.value = "food";
    expect(key(input, "Enter")).toBe(false); // default prevented: no form submit
    input.value = "travel";
    key(input, ",");
    input.value = "food";
    key(input, "Enter");
    expect(values()).toEqual([
      ["labels", "food"],
      ["labels", "travel"],
    ]);
    expect(input.value).toBe("");
    key(input, "Backspace");
    expect(values()).toEqual([["labels", "food"]]);
    document.querySelector<HTMLButtonElement>("[data-remove]")!.click();
    expect(values()).toEqual([]);
    expect(document.activeElement).toBe(input);
    expect(changes).toBe(5);
    off();
  });

  it("escapes tag text instead of parsing it as HTML", () => {
    mount(`<div class="sn-tags"><ul class="sn-tags-list"></ul><input class="sn-tags-input"></div>`);
    const off = tags();
    const input = document.querySelector<HTMLInputElement>(".sn-tags-input")!;
    input.value = "<img src=x>";
    key(input, "Enter");
    expect(document.querySelector(".sn-tags-list img")).toBeNull();
    expect(document.querySelector(".sn-tags-list span")!.textContent).toBe("<img src=x>");
    off();
  });
});

describe("tags with a framework in charge", () => {
  it("ignores keys another handler already prevented", () => {
    mount(`<div class="sn-tags"><ul class="sn-tags-list"></ul><input class="sn-tags-input"></div>`);
    const off = tags();
    const input = document.querySelector<HTMLInputElement>(".sn-tags-input")!;
    input.addEventListener("keydown", (e) => e.preventDefault());
    input.value = "food";
    key(input, "Enter");
    expect(document.querySelectorAll(".sn-tags-list li")).toHaveLength(0);
    off();
  });
});
