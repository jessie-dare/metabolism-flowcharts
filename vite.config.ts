import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { catalog } from "./renderer/catalog.ts";
export default defineConfig({
  base: "./",
  plugins: [
    viteSingleFile(),
    {
      name: "watch-markdown",
      // The catalog is evaluated with the config. Include file creation and
      // removal, as well as edits, and only restart once per client update.
      async hotUpdate({ file, server }) {
        if (this.environment.name !== "client" || !/\.(md|mmd)$/.test(file))
          return;
        await server.restart();
        return [];
      },
    },
  ],
  define: { __CATALOG__: JSON.stringify(catalog(process.cwd())) },
});
