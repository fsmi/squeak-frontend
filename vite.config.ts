/// <reference types="vitest/config" />
import { defineConfig, type UserConfig } from "vite";
import { fileURLToPath, URL } from "node:url";

import vue from "@vitejs/plugin-vue";
import VueRouter from "unplugin-vue-router/vite";
import vuetify from "vite-plugin-vuetify";

export default defineConfig({
  plugins: [
    VueRouter({
      routesFolder: "src/pages",
    }),
    vue({
      script: {
        defineModel: true,
      },
    }),
    vuetify({ autoImport: { labs: true }, styles: "sass" }),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    sourcemap: true,
    target: "es2022",
  },
  test: {
    globals: true,
  },
  // This cast has to be resolved by somehow telling ts to include the test field from vitest.
} as UserConfig);
