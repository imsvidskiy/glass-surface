import { defineConfig } from "tsdown";

export default defineConfig({
  entry: "src/index.ts",
  platform: "browser",
  target: "es2023",
  publint: true,

  attw: {
    excludeEntrypoints: ["./style.css"],
    level: "error",
  },

  copy: "../core/src/style.css",
  workspace: "packages/*",
});
