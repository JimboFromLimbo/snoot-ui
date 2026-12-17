import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end and visual tests against the built docs site (vite preview), so they exercise the
 * shipped dist/ CSS and JS. Runs on the installed Chrome by default; set PW_BROWSERS=all after
 * `pnpm exec playwright install` to add Firefox and WebKit for the behaviour and motion specs.
 * Visual snapshots are Linux only: they run in Docker (scripts/e2e-docker.sh, and CI) on
 * Playwright's pinned Chromium, so they are the same on every machine. Outside Docker the visual
 * spec is skipped.
 */
const all = process.env["PW_BROWSERS"] === "all";
const docker = !!process.env["PW_DOCKER"];

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  retries: process.env["CI"] ? 1 : 0,
  reporter: process.env["CI"] ? [["github"], ["html", { open: "never" }]] : "list",
  snapshotPathTemplate:
    "{testDir}/__screenshots__/{testFilePath}/{arg}-{projectName}-{platform}{ext}",
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled" } },
  use: { baseURL: "http://localhost:4317", trace: "retain-on-failure" },
  webServer: {
    command: "vite build && vite preview --port 4317 --strictPort",
    url: "http://localhost:4317",
    reuseExistingServer: false,
  },
  projects: [
    {
      name: "chrome",
      use: { ...devices["Desktop Chrome"], ...(docker ? {} : { channel: "chrome" }) },
      ...(docker ? {} : { testIgnore: /visual/ }),
    },
    ...(all
      ? [
          { name: "firefox", use: { ...devices["Desktop Firefox"] }, testIgnore: /visual/ },
          { name: "webkit", use: { ...devices["Desktop Safari"] }, testIgnore: /visual/ },
        ]
      : []),
  ],
});
