import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "glass-surface",
    compatibilityDate: "2026-09-25",

    assets: {
      notFoundHandling: "single-page-application",
    },
  },
});
