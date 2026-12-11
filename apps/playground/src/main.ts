import "@snootui/css";
import "@snootui/css/themes.css";
import {
  type ColorScheme,
  enhance,
  getColorScheme,
  getTheme,
  setColorScheme,
  setProgress,
  setTheme,
  toast,
} from "@snootui/core";
import { registerTheme, type ThemeInput } from "@snootui/core/themes";

enhance();

const $ = <T extends HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel)!;

$<HTMLButtonElement>("#toast-ok").addEventListener("click", () => toast("Saved"));
$<HTMLButtonElement>("#toast-error").addEventListener("click", () =>
  toast("Could not sync. Try again.", { tone: "error" }),
);

// Theme and scheme are independent: any theme in light or dark.
const theme = $<HTMLSelectElement>("#theme");
theme.value = getTheme() ?? "";
theme.addEventListener("change", () => setTheme(theme.value || null));
const scheme = $<HTMLSelectElement>("#scheme");
scheme.value = getColorScheme();
scheme.addEventListener("change", () => setColorScheme(scheme.value as ColorScheme));

const range = $<HTMLInputElement>("#progress-range");
const bar = $<HTMLElement>("#progress");
range.addEventListener("input", () => {
  const v = range.valueAsNumber;
  setProgress(bar, v);
  bar.dataset["tone"] = v > 100 ? "over" : v > 80 ? "close" : "";
});

// Every theme side by side: the same markup in nested data-theme scopes.
const sample = (name: string, label: string) => `
  <div data-theme="${name}" class="sn-card sn-stack" style="--gap: 12px; --sn-card-pad: 16px">
    <strong style="font: var(--sn-text-heading)">${label}</strong>
    <button class="sn-button" data-size="compact">Primary</button>
    <div class="sn-cluster" style="--gap: 6px">
      <span class="sn-chip" data-tone="ok">Paid</span>
      <input type="checkbox" role="switch" class="sn-switch" checked aria-label="${label} switch" />
    </div>
    <div class="sn-progress" role="progressbar" aria-label="${label} progress" aria-valuenow="64"
      style="--value: 64"><span></span></div>
  </div>`;
$<HTMLElement>("#theme-strip").innerHTML = [
  ["default", "Sticker"],
  ["soft", "Soft"],
  ["midnight", "Midnight"],
  ["terminal", "Terminal"],
  ["high-contrast", "High contrast"],
  ["custom", "Custom"],
]
  .map(([name, label]) => sample(name!, label!))
  .join("");

// Theme studio: a form → a ThemeInput → registerTheme("custom"). Re-registering replaces it.
const studio = $<HTMLElement>("#studio");
const field = <T extends HTMLInputElement | HTMLSelectElement>(name: string) =>
  $<T>(`[name="${name}"]`, studio);

function studioTheme(): ThemeInput {
  const radius = field<HTMLInputElement>("radius").valueAsNumber;
  const border = field<HTMLInputElement>("border").valueAsNumber;
  const density = field<HTMLInputElement>("density").valueAsNumber;
  const shadow = field<HTMLSelectElement>("shadow").value;
  const font = field<HTMLSelectElement>("font").value;
  const base = field<HTMLSelectElement>("extends").value;
  // closest("label"), not .labels: an <output> inside the label is labelable and claims it.
  for (const [name, value] of [
    ["radius", radius],
    ["border", border],
    ["density", density],
  ] as const) {
    field(name).closest("label")!.querySelector("output")!.value = String(value);
  }
  return {
    ...(base ? { extends: base } : {}),
    accent: {
      primary: field<HTMLInputElement>("primary").value,
      "on-accent": field<HTMLInputElement>("onAccent").value,
    },
    // Hard offsets need a solid shadow colour; soft blurs want a translucent one.
    ...(shadow === "hard" ? { color: { shadow: ["#16140F", "#000000"] as const } } : {}),
    radius: { xs: radius / 2, s: radius * 0.75, m: radius, l: radius * 1.5 },
    border: { width: border, "width-soft": Math.min(border, 1.5) },
    shadow:
      shadow === "hard"
        ? { s: 2, m: 4, l: 6 }
        : shadow === "none"
          ? { s: "none", m: "none", l: "none" }
          : {
              s: "0 1px 2px var(--sn-shadow)",
              m: "0 4px 14px var(--sn-shadow)",
              l: "0 16px 40px var(--sn-shadow)",
            },
    font: { display: font, text: font },
    control: { height: density, "height-compact": density - 8, hit: Math.max(density, 44) },
  };
}

function applyStudio() {
  const input = studioTheme();
  registerTheme("custom", input);
  $<HTMLElement>("#studio-json").textContent = JSON.stringify(input, null, 2);
}
studio.addEventListener("input", applyStudio);
applyStudio();

// Stress test: 2,000 tab groups still cost one click and one keydown listener.
$<HTMLButtonElement>("#stress").addEventListener("click", () => {
  const host = $<HTMLElement>("#stress-host");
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
    $<HTMLElement>("#stress-result").textContent =
      `2,000 tab groups rendered and interactive in ${Math.round(performance.now() - start)} ms, zero listeners added.`;
  });
});

// :indeterminate is a property, not an attribute.
$<HTMLInputElement>("#indeterminate").indeterminate = true;

// Enough rows to scroll the table under its sticky header.
const merchants = ["Fresh Mart", "City Transit", "Corner Café", "Book Nook", "Power Co."];
const categories = ["Groceries", "Transport", "Eating out", "Leisure", "Bills"];
$<HTMLElement>("#table-body").innerHTML = Array.from({ length: 12 }, (_, i) => {
  const amount = ((i * 37.13) % 180) + 4.5;
  return `<tr><td>Dec ${12 - i}</td><td>${merchants[i % 5]}</td><td>${categories[i % 5]}</td>
    <td data-numeric>$${amount.toFixed(2)}</td></tr>`;
}).join("");
