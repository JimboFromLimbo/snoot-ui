import { enhance } from "@snootui/core";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { FileDrop, NumberField } from "../src/controls";
import { CopyButton } from "../src/static";
import { TagInput } from "../src/tags";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const key = (el: Element, k: string) =>
  act(() => {
    el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  });

describe("batch 2 markup", () => {
  it("NumberField puts the input between labelled steppers", () => {
    expect(renderToStaticMarkup(<NumberField id="g" defaultValue={2} min={1} />)).toBe(
      '<div class="sn-input-group sn-number"><button type="button" data-step="-1" aria-label="Decrease" tabindex="-1">−</button><input type="number" id="g" min="1" value="2"/><button type="button" data-step="1" aria-label="Increase" tabindex="-1">+</button></div>',
    );
  });

  it("FileDrop ties hint and file list to the input", () => {
    const out = renderToStaticMarkup(<FileDrop id="r" title="Drop" hint="PDF only" multiple />);
    expect(out).toContain('<input type="file" id="r" aria-describedby="r-hint" multiple=""/>');
    expect(out).toContain('<output class="sn-dropzone-files" for="r"></output>');
  });

  it("CopyButton renders a polite, compact secondary button", () => {
    expect(renderToStaticMarkup(<CopyButton from="#key">Copy</CopyButton>)).toBe(
      '<button type="button" class="sn-button" data-variant="secondary" data-size="compact" data-sn="copy" data-copy-from="#key" aria-live="polite">Copy</button>',
    );
  });
});

describe("TagInput", () => {
  it("adds once even with enhance() running, removes, and reports changes", () => {
    const off = enhance();
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const onChange = vi.fn<(tags: string[]) => void>();
    act(() =>
      root.render(
        <TagInput label="Labels" name="labels" defaultValue={["food"]} onChange={onChange} />,
      ),
    );
    const input = host.querySelector<HTMLInputElement>(".sn-tags-input")!;
    // React tracks value through the instance setter; the prototype's one makes it see a change.
    // oxlint-disable-next-line typescript/unbound-method
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    act(() => {
      setter.call(input, "travel");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    key(input, "Enter");
    const values = () =>
      Array.from(host.querySelectorAll<HTMLInputElement>("input[type=hidden]"), (i) => i.value);
    expect(values()).toEqual(["food", "travel"]);
    expect(onChange).toHaveBeenLastCalledWith(["food", "travel"]);
    key(input, "Backspace");
    expect(values()).toEqual(["food"]);
    act(() => host.querySelector<HTMLButtonElement>("[data-remove]")!.click());
    expect(values()).toEqual([]);
    expect(document.activeElement).toBe(input);
    act(() => root.unmount());
    host.remove();
    off();
  });
});
