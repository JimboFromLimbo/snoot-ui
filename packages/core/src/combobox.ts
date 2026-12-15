import { closest, on } from "./delegate.js";

/**
 * Combobox (WAI-ARIA 1.2, editable, list autocomplete) and command palette, one behaviour.
 *
 * Combobox: <input role="combobox" aria-controls="list" aria-expanded="false"> and a
 * <div role="listbox" id="list" popover="manual"> of role="option" elements. Typing filters
 * the options and highlights the first match; arrows move the highlight (focus stays in the
 * input, aria-activedescendant points at it); Enter or a click chooses; Esc closes, then clears.
 *
 * Command palette: the same input and listbox inside <dialog class="sn-command">, with the
 * listbox inline instead of a popover. Choosing closes the dialog. In both, choosing an option
 * clicks it, so <a role="option" href> navigates and app click handlers run.
 */

const COMBO = 'input[role="combobox"]';
const OPTION = '[role="option"]';

const listOf = (input: HTMLInputElement) =>
  input.ownerDocument.getElementById(input.getAttribute("aria-controls") ?? "");
const comboOf = (list: Element) =>
  list.ownerDocument.querySelector<HTMLInputElement>(`${COMBO}[aria-controls="${list.id}"]`);
const isPopup = (list: HTMLElement) => list.hasAttribute("popover");
const isOpen = (list: HTMLElement) => !isPopup(list) || list.matches(":popover-open");

/** The text an option is matched and filled by: data-value, else its text. */
export const optionValue = (option: Element): string =>
  (option as HTMLElement).dataset["value"] ?? option.textContent?.trim() ?? "";

/** Whether an option matches a query: every word appears in its text or data-keywords. */
export function matches(option: Element, query: string): boolean {
  const hay =
    `${option.textContent} ${(option as HTMLElement).dataset["keywords"] ?? ""}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => hay.includes(word));
}

/** Visible, enabled options of a listbox, in order. */
export function visibleOptions(list: Element): HTMLElement[] {
  return [...list.querySelectorAll<HTMLElement>(OPTION)].filter(
    (o) => !o.hidden && o.getAttribute("aria-disabled") !== "true",
  );
}

/** Hide the options that do not match `query`. Returns the number still shown. */
export function filterOptions(list: Element, query: string): number {
  let shown = 0;
  for (const o of list.querySelectorAll<HTMLElement>(OPTION)) {
    o.hidden = !matches(o, query.trim());
    if (!o.hidden) shown++;
  }
  return shown;
}

function setActive(input: HTMLInputElement, list: HTMLElement, option: HTMLElement | undefined) {
  list.querySelector("[data-active]")?.removeAttribute("data-active");
  if (!option) return input.removeAttribute("aria-activedescendant");
  option.id ||= `${list.id}-${[...list.querySelectorAll(OPTION)].indexOf(option)}`;
  option.setAttribute("data-active", "");
  input.setAttribute("aria-activedescendant", option.id);
  option.scrollIntoView({ block: "nearest" });
}

function open(input: HTMLInputElement, list: HTMLElement) {
  if (isOpen(list)) return;
  // `source` anchors the popover to the input (CSS anchor positioning) where supported.
  (list as unknown as { showPopover(options: { source: Element }): void }).showPopover({
    source: input,
  });
  input.setAttribute("aria-expanded", "true");
}

function close(input: HTMLInputElement, list: HTMLElement) {
  setActive(input, list, undefined);
  if (!isPopup(list)) return;
  if (list.matches(":popover-open")) list.hidePopover();
  input.setAttribute("aria-expanded", "false");
}

/**
 * Set a text input's value so frameworks notice: through the prototype setter (React tracks the
 * instance one), then a change event. No input event, so the list does not reopen.
 */
function fill(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

function choose(input: HTMLInputElement, list: HTMLElement, option: HTMLElement) {
  for (const o of list.querySelectorAll(OPTION))
    o.setAttribute("aria-selected", String(o === option));
  const palette = input.closest<HTMLDialogElement>("dialog.sn-command");
  if (palette) {
    palette.close();
    return;
  }
  fill(input, optionValue(option));
  close(input, list);
}

export function combobox(root?: Document | ShadowRoot | Element): () => void {
  const offs = [
    on(
      "input",
      (event) => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || !input.matches(COMBO)) return;
        const list = listOf(input);
        if (!list) return;
        filterOptions(list, input.value);
        open(input, list);
        setActive(input, list, visibleOptions(list)[0]);
      },
      root,
    ),
    on(
      "keydown",
      (event) => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || !input.matches(COMBO)) return;
        const list = listOf(input);
        if (!list) return;
        const { key } = event;
        if (key === "ArrowDown" || key === "ArrowUp") {
          event.preventDefault();
          const all = visibleOptions(list);
          const at = all.findIndex((o) => o.hasAttribute("data-active"));
          if (!isOpen(list)) {
            // Opening shows every option, starting at the chosen one.
            filterOptions(list, "");
            open(input, list);
            const all2 = visibleOptions(list);
            const chosen = all2.findIndex((o) => o.getAttribute("aria-selected") === "true");
            setActive(
              input,
              list,
              all2[chosen >= 0 ? chosen : key === "ArrowUp" ? all2.length - 1 : 0],
            );
            return;
          }
          if (event.altKey) return;
          const step = key === "ArrowDown" ? 1 : -1;
          const next =
            at < 0 ? (step > 0 ? 0 : all.length - 1) : (at + step + all.length) % all.length;
          setActive(input, list, all[next]);
        } else if (key === "Enter") {
          const active = isOpen(list) ? list.querySelector<HTMLElement>("[data-active]") : null;
          if (!active) return;
          event.preventDefault();
          active.click();
        } else if (key === "Escape" && isPopup(list)) {
          if (isOpen(list)) close(input, list);
          else if (input.value) {
            fill(input, "");
            filterOptions(list, "");
          } else return;
          event.preventDefault();
        } else if (key === "Tab") close(input, list);
      },
      root,
    ),
    // Keep focus in the input when the pointer presses an option, so focusout does not close
    // the list before the click lands.
    on(
      "mousedown",
      (event) => {
        if (closest(event, `[role="listbox"] ${OPTION}`)) event.preventDefault();
      },
      root,
    ),
    on(
      "click",
      (event) => {
        const option = closest(event, OPTION);
        const list = option?.closest<HTMLElement>('[role="listbox"]');
        const input = list && comboOf(list);
        if (option && list && input && option.getAttribute("aria-disabled") !== "true")
          choose(input, list, option);
      },
      root,
    ),
    on(
      "focusout",
      (event) => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || !input.matches(COMBO)) return;
        const list = listOf(input);
        if (list && !list.contains(event.relatedTarget as Node | null)) close(input, list);
      },
      root,
    ),
    // A palette starts fresh, first command highlighted, each time it opens. toggle does not
    // bubble: capture it.
    on(
      "toggle",
      (event) => {
        const d = event.target;
        if (!(d instanceof HTMLDialogElement) || !d.matches(".sn-command")) return;
        if ((event as ToggleEvent).newState !== "open") return;
        const input = d.querySelector<HTMLInputElement>(COMBO);
        const list = input && listOf(input);
        if (!input || !list) return;
        input.value = "";
        filterOptions(list, "");
        setActive(input, list, visibleOptions(list)[0]);
      },
      root,
      true,
    ),
    // ⌘K / Ctrl+K opens the palette marked data-hotkey="k" (any letter works).
    on(
      "keydown",
      (event) => {
        if (!(event.metaKey || event.ctrlKey) || event.altKey || event.key.length !== 1) return;
        const doc = (event.target as Node).ownerDocument ?? (event.target as Document);
        const d = doc.querySelector<HTMLDialogElement>(
          `dialog.sn-command[data-hotkey="${event.key.toLowerCase()}"]`,
        );
        if (!d) return;
        event.preventDefault();
        if (d.open) d.close();
        else d.showModal();
      },
      root,
    ),
  ];
  return () => offs.forEach((off) => off());
}
