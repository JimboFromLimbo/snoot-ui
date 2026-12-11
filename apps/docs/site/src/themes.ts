import { registerTheme, type ThemeInput } from "@snootui/core/themes";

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
const SAMPLES = [
  ["default", "Sticker"],
  ["soft", "Soft"],
  ["midnight", "Midnight"],
  ["terminal", "Terminal"],
  ["high-contrast", "High contrast"],
  ["custom", "Custom"],
]
  .map(([name, label]) => sample(name!, label!))
  .join("");

export function themeStrip(host: HTMLElement | null): void {
  if (host) host.innerHTML = SAMPLES;
}

// Theme studio: a form → a ThemeInput → registerTheme("custom"). Re-registering replaces it.
let root: HTMLElement;
const field = <T extends HTMLInputElement | HTMLSelectElement>(name: string) =>
  root.querySelector<T>(`[name="${name}"]`)!;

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
  try {
    localStorage.setItem(KEY, JSON.stringify(input));
  } catch {
    // Storage disabled: the custom theme lasts for this page only.
  }
  root.querySelector("#studio-json")!.textContent = JSON.stringify(input, null, 2);
}

/** Wire the studio form, if this page has one. Re-registering "custom" replaces it. */
export function studio(host: HTMLElement | null): void {
  if (!host) return;
  root = host;
  host.addEventListener("input", applyStudio);
  applyStudio();
}

const KEY = "sn-docs-studio";

/**
 * "Custom" is offered in the header on every page, so register the studio's last theme (or a
 * starter) everywhere, not only on the theming page.
 */
export function restoreCustom(): void {
  let input: ThemeInput = {
    extends: "soft",
    accent: { primary: "#e8590c", "on-accent": "#ffffff" },
  };
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) input = JSON.parse(saved) as ThemeInput;
  } catch {
    // Unreadable: keep the starter.
  }
  registerTheme("custom", input);
}
