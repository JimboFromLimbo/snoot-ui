import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { docsPages } from "./render/plugin.ts";

const app = fileURLToPath(new URL(".", import.meta.url));
const root = fileURLToPath(new URL("./site", import.meta.url));

export default defineConfig({
  root,
  appType: "mpa",
  // Pages are generated into site/, so the build goes up one level to keep dist/ at the app root.
  build: { outDir: "../dist", emptyOutDir: true },
  plugins: [docsPages({ root, app })],
});
