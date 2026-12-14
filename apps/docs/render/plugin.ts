import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import type { Plugin, ViteDevServer } from "vite";
import type { Page } from "./build.ts";
import { docsFiles } from "./frameworks.ts";

/**
 * Renders the docs to static HTML files in the Vite root before Vite sees them, so every page
 * is a plain multi-page entry: real HTML at build, no client-side rendering. In dev the pages
 * are re-rendered whenever content/, render/ or a package's src/docs.md changes, then the
 * browser reloads.
 */
export function docsPages(o: { root: string; app: string }): Plugin {
  const write = (pages: Page[], css: string) => {
    writeFileSync(join(o.root, "src/frameworks.css"), css);
    for (const dir of ["components", "guides"])
      rmSync(join(o.root, dir), { recursive: true, force: true });
    for (const p of pages) {
      const file = join(o.root, p.file);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, p.html);
    }
    return pages;
  };
  const watched = (file: string) => {
    const rel = relative(o.app, file);
    return rel.startsWith("content") || rel.startsWith("render") || file.endsWith("/src/docs.md");
  };
  const render = async (server: ViteDevServer) => {
    const mod = (await server.ssrLoadModule(
      join(o.app, "render/build.ts"),
    )) as typeof import("./build.ts");
    return write(mod.renderSite(), mod.renderFrameworkCss());
  };

  return {
    name: "snoot-docs-pages",
    async config(_config, env) {
      if (env.command !== "build") return;
      const { renderSite, renderFrameworkCss } =
        (await import("./build.ts")) as typeof import("./build.ts");
      const pages = write(renderSite(), renderFrameworkCss());
      return {
        build: {
          rollupOptions: {
            input: Object.fromEntries(pages.map((p) => [p.file, join(o.root, p.file)])),
          },
        },
      };
    },
    async configureServer(server) {
      await render(server);
      server.watcher.add([join(o.app, "content"), join(o.app, "render"), ...docsFiles()]);
      server.watcher.on("change", async (file) => {
        if (!watched(file)) return;
        for (const id of server.moduleGraph.idToModuleMap.keys())
          if (watched(id))
            server.moduleGraph.invalidateModule(server.moduleGraph.getModuleById(id)!);
        try {
          await render(server);
          server.ws.send({ type: "full-reload" });
        } catch (error) {
          server.config.logger.error(String(error));
        }
      });
    },
  };
}
