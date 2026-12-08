/** Update a .ui-progress: one custom property (compositor-only fill) plus its ARIA value. */
export function setProgress(el: HTMLElement, value: number): void {
  const v = Math.max(0, Math.min(100, value));
  el.style.setProperty("--value", String(v));
  el.setAttribute("aria-valuenow", String(Math.round(v)));
}
