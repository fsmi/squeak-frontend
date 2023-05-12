import { defineNuxtPlugin } from "#app";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
import { aliases, mdi } from "vuetify/lib/iconsets/mdi-svg";

export type vuetifyColors = "error" | "info" | "success" | "warning";

export default defineNuxtPlugin((nuxtApp) => {
  const vuetify = createVuetify({
    ssr: true,
    components,
    directives,
    icons: {
      defaultSet: "mdi",
      aliases,
      sets: {
        mdi,
      },
    },
    theme: {
      // https://next.vuetifyjs.com/en/features/theme/
      defaultTheme: "light",
      themes: {
        light: {
          dark: false,
          colors: {
            background: "#F1F1F1",
            surface: "#FFFFFF",
            primary: "#000056",
            secondary: "#03339B",
            tertiary: "#b8d8f9",
            quaternary: "#ebf4fe",
            error: "#931010",
            info: "#7CBAEE",
            success: "#4CAF50",
            warning: "#FF5D00",
          },
        },
        dark: {
          dark: true,
          colors: {
            background: "#111111",
            surface: "#3A3A3A",
            primary: "#000056",
            tertiary: "#b8d8f9",
            quaternary: "#ebf4fe",
            secondary: "#03339B",
            error: "#931010",
            info: "#7CBAEE",
            success: "#4CAF50",
            warning: "#FF5D00",
          },
        },
      },
    },
    display: {
      mobileBreakpoint: "md",
    },
  });
  nuxtApp.vueApp.use(vuetify);
});
