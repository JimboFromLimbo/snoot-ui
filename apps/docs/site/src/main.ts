import {
  type ColorScheme,
  enhance,
  getColorScheme,
  getTheme,
  on,
  setColorScheme,
  setProgress,
  setTheme,
  toast,
} from "@snootui/core";
import { restoreCustom, studio, themeStrip } from "./themes.ts";

enhance();

const $ = <T extends Element>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel);

// Theme and scheme are independent: any theme in light or dark.
const theme = $<HTMLSelectElement>("#theme")!;
theme.value = getTheme() ?? "";
theme.addEventListener("change", () => setTheme(theme.value || null));
const scheme = $<HTMLSelectElement>("#scheme")!;
scheme.value = getColorScheme();
scheme.addEventListener("change", () => setColorScheme(scheme.value as ColorScheme));

// Framework for code samples: <html data-framework> shows that framework's blocks (see layout.ts).
const framework = $<HTMLSelectElement>("#framework")!;
framework.value = document.documentElement.dataset["framework"] ?? framework.value;
framework.addEventListener("change", () => {
  document.documentElement.dataset["framework"] = framework.value;
  try {
    localStorage.setItem(framework.dataset["key"]!, framework.value);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
});

// Close the mobile nav sheet when a link in it is followed (same-page anchors included).
on("click", (event) => {
  const link = (event.target as Element).closest("#docs-nav-sheet a");
  if (link) link.closest("dialog")!.close();
});

// Copy buttons: copy the <pre> of the same code block.
on("click", async (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>("[data-copy]");
  if (!button) return;
  const pre = button.closest(".docs-code")!.querySelector("pre")!;
  const text = pre.textContent ?? "";
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Press ⌘C";
    getSelection()?.selectAllChildren(pre);
  }
  setTimeout(() => (button.textContent = "Copy"), 1500);
});

// Demo wiring. data-demo-* attributes are stripped from the code shown on the page.
on("click", (event) => {
  const button = (event.target as Element).closest<HTMLElement>("[data-demo-toast]");
  if (!button) return;
  const { demoTone, demoAction } = button.dataset;
  toast(button.dataset["demoToast"]!, {
    ...(demoTone === "error" && { tone: "error" }),
    ...(demoAction && { action: { label: demoAction, onClick: () => toast("Restored") } }),
  });
});
on("input", (event) => {
  const range = (event.target as Element).closest<HTMLInputElement>("[data-demo-progress]");
  if (!range) return;
  const bar = document.getElementById(range.dataset["demoProgress"]!)!;
  const v = range.valueAsNumber;
  setProgress(bar, v);
  bar.dataset["tone"] = v > 100 ? "over" : v > 80 ? "close" : "";
});
// :indeterminate is a property, not an attribute.
for (const box of document.querySelectorAll<HTMLInputElement>("[data-demo-indeterminate]"))
  box.indeterminate = true;

restoreCustom();
themeStrip($("#theme-strip"));
studio($("#studio"));

// Stress test: 2,000 tab groups still cost one click and one keydown listener.
$("#stress")?.addEventListener("click", () => {
  const host = $<HTMLElement>("#stress-host")!;
  const start = performance.now();
  let html = "";
  for (let i = 0; i < 2000; i++) {
    html += `<div class="sn-tabs" data-sn="tabs"><div role="tablist" aria-label="Group ${i}">
      <button role="tab" aria-selected="true" aria-controls="s${i}a">A</button>
      <button role="tab" aria-selected="false" tabindex="-1" aria-controls="s${i}b">B</button></div>
      <div role="tabpanel" id="s${i}a">Panel A ${i}</div><div role="tabpanel" id="s${i}b" hidden>Panel B ${i}</div></div>`;
  }
  host.innerHTML = html;
  requestAnimationFrame(() => {
    $<HTMLElement>("#stress-result")!.textContent =
      `2,000 tab groups rendered and interactive in ${Math.round(performance.now() - start)} ms, zero listeners added.`;
  });
});
