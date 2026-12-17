import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "happy-dom",
    include: ["tests/**/*.test.ts"],
    // Node 25+ has its own global localStorage, a no-op without --localstorage-file, and it
    // shadows happy-dom's. Turn it off so the theme tests store into happy-dom's.
    poolOptions: { forks: { execArgv: ["--no-experimental-webstorage"] } },
  },
});
