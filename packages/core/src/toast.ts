import { closest, on } from "./delegate.js";

/**
 * toast("Saved") — brief status message. The region is created on first use, lives in the top
 * layer (popover="manual", so it shows above open dialogs) and is reused after that.
 *
 * Screen readers hear toasts through two live regions that sit outside the popover and exist
 * before any message is written to them: a live region that appears already filled is often
 * not announced. Errors go to the assertive one and stay until dismissed; everything else is
 * polite. Timers pause while the pointer or keyboard focus is on a toast (WCAG 2.2.1).
 */

export type ToastOptions = {
  tone?: "ok" | "error";
  /** Milliseconds before it leaves. 0 keeps it until dismissed. Default 3000; errors: 0. */
  duration?: number;
  /** Most toasts on screen; the oldest leaves first. Default 3. */
  max?: number;
  /** A button in the toast, e.g. Undo. Clicking it runs `onClick` and dismisses the toast. */
  action?: { label: string; onClick: () => void };
  /** Show a close button. Default: when the toast stays until dismissed. */
  dismissible?: boolean;
};

export type ToastHandle = { dismiss(): void; element: HTMLElement };

type Entry = ToastHandle & { pause(): void; resume(): void; action?: () => void };

let region: HTMLElement | null = null;
let live: { polite: HTMLElement; assertive: HTMLElement } | null = null;
let liveReady = 0;
const entries = new WeakMap<HTMLElement, Entry>();

function getRegion(doc: Document): HTMLElement {
  if (region?.isConnected) return region;
  region = doc.createElement("div");
  region.className = "sn-toast-region";
  region.setAttribute("popover", "manual");
  region.setAttribute("aria-label", "Notifications");
  doc.body.append(region);
  wire(doc);
  return region;
}

function getLive(doc: Document) {
  if (live?.polite.isConnected) return live;
  const box = doc.createElement("div");
  box.className = "sn-visually-hidden";
  const make = (politeness: "polite" | "assertive") => {
    const el = doc.createElement("div");
    el.setAttribute("aria-live", politeness);
    el.setAttribute("aria-atomic", "true");
    box.append(el);
    return el;
  };
  live = { polite: make("polite"), assertive: make("assertive") };
  doc.body.append(box);
  // Give assistive tech a moment to register the new regions before the first message.
  liveReady = Date.now() + 150;
  return live;
}

/** Write `message` into a live region; appending a fresh node re-announces repeated text. */
function announce(doc: Document, message: string, assertive: boolean) {
  const target = getLive(doc)[assertive ? "assertive" : "polite"];
  const write = () => {
    const line = doc.createElement("div");
    line.textContent = message;
    target.replaceChildren(line);
  };
  const wait = liveReady - Date.now();
  if (wait > 0) setTimeout(write, wait);
  else write();
}

let wired = false;
/** True while the pointer or focus is on the region: every timer waits. */
let held = false;
let hovered = false;
let focused = false;
/** Delegated, once per page: pause on hover/focus, close and action buttons. */
function wire(doc: Document) {
  if (wired) return;
  wired = true;
  const each = (fn: (e: Entry) => void) => {
    if (!region) return;
    for (const el of region.querySelectorAll<HTMLElement>(".sn-toast")) {
      const entry = entries.get(el);
      if (entry) fn(entry);
    }
  };
  const sync = () => {
    if (held === (hovered || focused)) return;
    held = !held;
    each((e) => (held ? e.pause() : e.resume()));
  };
  const inRegion = (node: EventTarget | null) =>
    node instanceof Element && !!node.closest(".sn-toast-region");
  on("pointerover", (e) => ((hovered = inRegion(e.target)), sync()), doc);
  on("focusin", (e) => ((focused = inRegion(e.target)), sync()), doc);
  on("focusout", (e) => ((focused = inRegion(e.relatedTarget)), sync()), doc);
  on(
    "click",
    (e) => {
      const button = closest(e, ".sn-toast [data-sn-toast]");
      if (!button) return;
      const entry = entries.get(button.closest<HTMLElement>(".sn-toast")!);
      if (button.dataset["snToast"] === "action") entry?.action?.();
      entry?.dismiss();
    },
    doc,
  );
}

/** Bring the region back to the top of the top layer (a dialog opened since would cover it). */
function raise(r: HTMLElement): void {
  if (typeof r.showPopover !== "function") return;
  if (r.matches(":popover-open")) r.hidePopover();
  r.showPopover();
}

function button(doc: Document, kind: "action" | "close", label: string): HTMLButtonElement {
  const b = doc.createElement("button");
  b.type = "button";
  b.className = `sn-toast-${kind}`;
  b.dataset["snToast"] = kind;
  if (kind === "close") b.setAttribute("aria-label", label);
  else b.textContent = label;
  return b;
}

export function toast(message: string, options: ToastOptions = {}): ToastHandle {
  const { tone = "ok", max = 3, action } = options;
  const duration = options.duration ?? (tone === "error" ? 0 : 3000);
  const dismissible = options.dismissible ?? duration === 0;
  const doc = document;
  const r = getRegion(doc);
  const el = doc.createElement("div");
  el.className = "sn-toast";
  el.dataset["tone"] = tone;
  const text = doc.createElement("span");
  text.textContent = message;
  el.append(text);
  if (action) el.append(button(doc, "action", action.label));
  if (dismissible) el.append(button(doc, "close", "Dismiss notification"));
  r.append(el);
  raise(r);
  announce(doc, action ? `${message}. ${action.label} available.` : message, tone === "error");

  let timer: ReturnType<typeof setTimeout> | undefined;
  let remaining = duration;
  let started = 0;
  let gone = false;
  const resume = () => {
    if (gone || duration <= 0 || timer !== undefined) return;
    started = Date.now();
    timer = setTimeout(dismiss, remaining);
  };
  const pause = () => {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    remaining = Math.max(0, remaining - (Date.now() - started));
  };
  const dismiss = () => {
    if (gone) return;
    gone = true;
    clearTimeout(timer);
    // Keep keyboard users somewhere sensible when the toast they were on goes away.
    if (el.contains(doc.activeElement)) (doc.activeElement as HTMLElement).blur();
    el.dataset["closing"] = "";
    const remove = () => {
      el.remove();
      if (r.childElementCount) return;
      // Nothing left to hover or focus: the next toast must not start out paused.
      held = hovered = focused = false;
      if (r.matches(":popover-open")) r.hidePopover();
    };
    // Wait for the exit transition, but never rely on transitionend alone (reduced motion: 0ms).
    el.addEventListener("transitionend", remove, { once: true });
    setTimeout(remove, 400);
  };
  const entry: Entry = { dismiss, element: el, pause, resume, action: action?.onClick };
  entries.set(el, entry);
  if (!held) resume();

  const shown = [...r.querySelectorAll<HTMLElement>(".sn-toast:not([data-closing])")];
  for (const old of shown.slice(0, Math.max(0, shown.length - max))) entries.get(old)?.dismiss();
  return { dismiss, element: el };
}
