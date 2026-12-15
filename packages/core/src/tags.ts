import { closest, on } from "./delegate.js";

/**
 * What a key press in a tag input means, for every adapter: "add" the typed text (Enter or a
 * comma with something typed), "pop" the last tag (Backspace in an empty input), or nothing.
 */
export function tagAction(key: string, value: string): "add" | "pop" | null {
  if ((key === "Enter" || key === ",") && value.trim()) return "add";
  if (key === "Backspace" && value === "") return "pop";
  return null;
}

/** Split typed or pasted text into tags: commas and newlines separate, blanks are dropped. */
export function splitTags(text: string): string[] {
  return text
    .split(/[,\n]/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/** A chip's fixed markup; tag text only ever goes in through textContent and properties. */
const CHIP = '<span></span><button type="button" data-remove>×</button><input type="hidden">';

function add(box: Element, input: HTMLInputElement, text: string) {
  const list = box.querySelector(".sn-tags-list");
  if (!list) return;
  const have = new Set(
    Array.from(list.querySelectorAll<HTMLInputElement>("input"), (i) => i.value),
  );
  for (const value of splitTags(text)) {
    if (have.has(value)) continue;
    have.add(value);
    const li = input.ownerDocument.createElement("li");
    li.className = "sn-chip";
    li.innerHTML = CHIP;
    const [label, remove, hidden] = li.children as unknown as [
      HTMLElement,
      HTMLElement,
      HTMLInputElement,
    ];
    label.textContent = value;
    remove.setAttribute("aria-label", `Remove ${value}`);
    hidden.name = input.dataset["name"] ?? "tags";
    hidden.value = value;
    list.append(li);
  }
}

const changed = (input: HTMLInputElement) =>
  input.dispatchEvent(new Event("change", { bubbles: true }));

/** The tag text input an event is for, with its box, unless a framework already handled it. */
function target(event: Event): [HTMLInputElement, Element] | null {
  const input = event.target;
  const box =
    !event.defaultPrevented && input instanceof HTMLInputElement && input.matches(".sn-tags-input")
      ? input.closest(".sn-tags")
      : null;
  return box ? [input as HTMLInputElement, box] : null;
}

/**
 * Tag inputs: `.sn-tags` holding a `.sn-tags-list` of chips and a `.sn-tags-input`. Enter or a
 * comma adds what was typed (pasting "a, b" adds both), Backspace on an empty input removes the
 * last tag, and each chip's remove button removes it. Each tag posts as a hidden input named by
 * the text input's data-name. Fires change on the text input after every edit. Events a
 * framework already handled (defaultPrevented) are left alone, so a controlled component and
 * enhance() never both add the same tag.
 */
export function tags(root?: Document | ShadowRoot | Element): () => void {
  const offs = [
    on(
      "keydown",
      (event) => {
        const t = target(event);
        const action = t && tagAction(event.key, t[0].value);
        if (!t || !action) return;
        const [input, box] = t;
        if (action === "add") {
          event.preventDefault();
          add(box, input, input.value);
          input.value = "";
        } else {
          const last = box.querySelector(".sn-tags-list > li:last-child");
          if (!last) return;
          last.remove();
        }
        changed(input);
      },
      root,
    ),
    on(
      "paste",
      (event) => {
        const t = target(event);
        const text = event.clipboardData?.getData("text") ?? "";
        if (!t || splitTags(text).length < 2) return;
        event.preventDefault();
        add(t[1], t[0], text);
        changed(t[0]);
      },
      root,
    ),
    on(
      "click",
      (event) => {
        const remove = event.defaultPrevented
          ? null
          : closest(event, ".sn-tags-list [data-remove]");
        const input = remove
          ?.closest(".sn-tags")
          ?.querySelector<HTMLInputElement>(".sn-tags-input");
        if (!remove || !input) return;
        remove.closest("li")?.remove();
        input.focus();
        changed(input);
      },
      root,
    ),
  ];
  return () => offs.forEach((off) => off());
}
