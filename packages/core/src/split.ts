import { closest, on } from "./delegate.js";

/**
 * Resizable panes: <div class="sn-split"> holding pane, <div role="separator" tabindex="0"
 * aria-valuenow aria-valuemin aria-valuemax>, pane. The first pane's size is --split (a
 * percentage). Drag the separator (pointer capture, one layout read per drag, writes batched
 * to animation frames) or use the arrow keys (data-step, default 5) and Home/End. Fires a
 * bubbling "sn-resize" event with the new percentage when a drag or key press ends.
 */

const HANDLE = '.sn-split > [role="separator"]';

const num = (el: Element, attr: string, fallback: number) => {
  const v = Number(el.getAttribute(attr));
  return el.hasAttribute(attr) && Number.isFinite(v) ? v : fallback;
};

/** Clamp a percentage to the separator's aria-valuemin/max. */
export function clampSplit(handle: Element, value: number): number {
  return Math.min(
    num(handle, "aria-valuemax", 100),
    Math.max(num(handle, "aria-valuemin", 0), value),
  );
}

/** Set the split to `value` percent (clamped). Returns the value applied. */
export function setSplit(handle: Element, value: number): number {
  const v = Math.round(clampSplit(handle, value) * 10) / 10;
  handle.parentElement?.style.setProperty("--split", `${v}%`);
  handle.setAttribute("aria-valuenow", String(Math.round(v)));
  return v;
}

const resized = (handle: Element, value: number) =>
  handle.dispatchEvent(new CustomEvent("sn-resize", { bubbles: true, detail: { value } }));

export function split(root?: Document | ShadowRoot | Element): () => void {
  let drag: {
    handle: HTMLElement;
    start: number;
    size: number;
    vertical: boolean;
    value: number;
    frame: number;
  } | null = null;

  const offs = [
    on(
      "pointerdown",
      (event) => {
        const handle = closest(event, HANDLE);
        if (!handle || event.button !== 0) return;
        event.preventDefault();
        handle.setPointerCapture(event.pointerId);
        const vertical = handle.parentElement!.dataset["orientation"] === "vertical";
        const box = handle.parentElement!.getBoundingClientRect();
        drag = {
          handle,
          vertical,
          start: vertical ? box.top : box.left,
          size: vertical ? box.height : box.width,
          value: num(handle, "aria-valuenow", 50),
          frame: 0,
        };
        handle.setAttribute("data-dragging", "");
        handle.focus();
      },
      root,
    ),
    on(
      "pointermove",
      (event) => {
        if (!drag || drag.size <= 0) return;
        const d = drag;
        const pos = d.vertical ? event.clientY : event.clientX;
        d.value = clampSplit(d.handle, ((pos - d.start) / d.size) * 100);
        if (!d.frame)
          d.frame = requestAnimationFrame(() => {
            d.frame = 0;
            setSplit(d.handle, d.value);
          });
      },
      root,
    ),
    ...(["pointerup", "pointercancel"] as const).map((type) =>
      on(
        type,
        () => {
          if (!drag) return;
          cancelAnimationFrame(drag.frame);
          drag.handle.removeAttribute("data-dragging");
          resized(drag.handle, setSplit(drag.handle, drag.value));
          drag = null;
        },
        root,
      ),
    ),
    on(
      "keydown",
      (event) => {
        const handle = closest(event, HANDLE);
        if (!handle) return;
        const now = num(handle, "aria-valuenow", 50);
        const step = Number(handle.dataset["step"] ?? 5);
        const moves: Record<string, number> = {
          ArrowLeft: now - step,
          ArrowUp: now - step,
          ArrowRight: now + step,
          ArrowDown: now + step,
          Home: -Infinity,
          End: Infinity,
        };
        const target = moves[event.key];
        if (target === undefined) return;
        event.preventDefault();
        resized(handle, setSplit(handle, target));
      },
      root,
    ),
  ];
  return () => offs.forEach((off) => off());
}
