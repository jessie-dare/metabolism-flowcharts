import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { catalog } from "./renderer/catalog.ts";
export default defineConfig({
  base: "./",
  plugins: [
    viteSingleFile(),
    {
      name: "watch-markdown",
      handleHotUpdate({ file, server }) {
        if (file.endsWith(".md")) return server.restart().then(() => []);
      },
    },
  ],
  define: { __CATALOG__: JSON.stringify(catalog(process.cwd())) },
});
