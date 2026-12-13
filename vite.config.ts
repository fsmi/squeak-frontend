/// <reference types="vitest/config" />
import { fileURLToPath, URL } from "node:url";
import { defineConfig, type UserConfig } from "vite";

import vue from "@vitejs/plugin-vue";
import childProcess from "node:child_process";
import VueRouter from "unplugin-vue-router/vite";
import vuetify from "vite-plugin-vuetify";
import pkg from "./package.json";

const commitHash = childProcess
  .execSync("git rev-parse --short HEAD")
  .toString()
  .trim();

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
  ssr: {
    noExternal: ["@vue/apollo-composable"],
  },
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
  define: {
    __COMMIT_HASH__: JSON.stringify(commitHash),
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  // This cast has to be resolved by somehow telling ts to include the test field from vitest.
} as UserConfig);
