/**
 * toast("Saved") — brief status message. The region is created on first use, lives in the top
 * layer (popover="manual", so it shows above open dialogs) and is reused after that.
 * Errors announce with role=alert, everything else with role=status.
 */

export type ToastOptions = {
  tone?: "ok" | "error";
  /** Milliseconds before it leaves. 0 keeps it until dismissed. Default 3000. */
  duration?: number;
  /** Most toasts on screen; the oldest leaves first. Default 3. */
  max?: number;
};

export type ToastHandle = { dismiss(): void; element: HTMLElement };

let region: HTMLElement | null = null;
const handles = new WeakMap<HTMLElement, ToastHandle>();

function getRegion(doc: Document): HTMLElement {
  if (region?.isConnected) return region;
  region = doc.createElement("div");
  region.className = "sn-toast-region";
  region.setAttribute("popover", "manual");
  doc.body.append(region);
  return region;
}

/** Bring the region back to the top of the top layer (a dialog opened since would cover it). */
function raise(r: HTMLElement): void {
  if (typeof r.showPopover !== "function") return;
  if (r.matches(":popover-open")) r.hidePopover();
  r.showPopover();
}

export function toast(message: string, options: ToastOptions = {}): ToastHandle {
  const { tone = "ok", duration = 3000, max = 3 } = options;
  const r = getRegion(document);
  const el = document.createElement("div");
  el.className = "sn-toast";
  el.dataset["tone"] = tone;
  el.setAttribute("role", tone === "error" ? "alert" : "status");
  el.textContent = message;
  r.append(el);
  raise(r);

  let timer: ReturnType<typeof setTimeout> | undefined;
  let gone = false;
  const dismiss = () => {
    if (gone) return;
    gone = true;
    clearTimeout(timer);
    el.dataset["closing"] = "";
    const remove = () => {
      el.remove();
      if (!r.childElementCount && r.matches(":popover-open")) r.hidePopover();
    };
    // Wait for the exit transition, but never rely on transitionend alone (reduced motion: 0ms).
    el.addEventListener("transitionend", remove, { once: true });
    setTimeout(remove, 400);
  };
  if (duration > 0) timer = setTimeout(dismiss, duration);

  const live = [...r.querySelectorAll<HTMLElement>(".sn-toast:not([data-closing])")];
  for (const old of live.slice(0, Math.max(0, live.length - max))) {
    handles.get(old)?.dismiss();
  }
  const handle = { dismiss, element: el };
  handles.set(el, handle);
  return handle;
}
