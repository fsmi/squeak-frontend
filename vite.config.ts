import { fileURLToPath, URL } from "node:url";

import vue from "@vitejs/plugin-vue";
import VueRouter from "unplugin-vue-router/vite";
import vuetify from "vite-plugin-vuetify";
import { defineConfig } from "vitest/config";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    VueRouter({
      routesFolder: "src/pages",
    }),
    vue(),
    vuetify({ autoImport: true, styles: "sass" }),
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
  ssr: {
    noExternal: ["vuetify", "vue-i18n", "@vue/apollo-option"]
  },
});
