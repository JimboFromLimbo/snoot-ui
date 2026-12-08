import "@ui/css";
import { enhance, getTheme, setProgress, setTheme, toast, type Theme } from "@ui/core";

enhance();

const $ = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)!;

$<HTMLButtonElement>("#toast-ok").addEventListener("click", () => toast("Saved"));
$<HTMLButtonElement>("#toast-error").addEventListener("click", () =>
  toast("Could not sync. Try again.", { tone: "error" }),
);

const theme = $<HTMLSelectElement>("#theme");
theme.value = getTheme();
theme.addEventListener("change", () => setTheme(theme.value as Theme));

const range = $<HTMLInputElement>("#progress-range");
const bar = $<HTMLElement>("#progress");
range.addEventListener("input", () => {
  const v = range.valueAsNumber;
  setProgress(bar, v);
  bar.dataset["tone"] = v > 100 ? "over" : v > 80 ? "close" : "";
});

// Stress test: 2,000 tab groups still cost one click and one keydown listener.
$<HTMLButtonElement>("#stress").addEventListener("click", () => {
  const host = $<HTMLElement>("#stress-host");
  const start = performance.now();
  let html = "";
  for (let i = 0; i < 2000; i++) {
    html += `<div class="ui-tabs" data-ui="tabs"><div role="tablist" aria-label="Group ${i}">
      <button role="tab" aria-selected="true" aria-controls="s${i}a">A</button>
      <button role="tab" aria-selected="false" tabindex="-1" aria-controls="s${i}b">B</button></div>
      <div role="tabpanel" id="s${i}a">Panel A ${i}</div><div role="tabpanel" id="s${i}b" hidden>Panel B ${i}</div></div>`;
  }
  host.innerHTML = html;
  requestAnimationFrame(() => {
    $<HTMLElement>("#stress-result").textContent =
      `2,000 tab groups rendered and interactive in ${Math.round(performance.now() - start)} ms, zero listeners added.`;
  });
});
