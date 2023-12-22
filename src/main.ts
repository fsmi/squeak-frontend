import "./assets/main.css";

import { h, onBeforeMount, provide } from "vue";
import App from "./App.vue";

// Vuetify
import { createVuetify } from "vuetify";
import { aliases, mdi } from "vuetify/iconsets/mdi-svg";
import "vuetify/styles";

export type vuetifyColors = "error" | "info" | "success" | "warning";
const vuetify = createVuetify({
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

// Pinia
import { createPinia } from "pinia";

// Apollo
import { DefaultApolloClient } from "@vue/apollo-composable";
import { apolloClient, apolloProvider } from "./apollo";

// i18n
import { $i18n } from "@/i18n";

import { useAuth } from "@/stores/auth";
import { accessGranted, type AuthGuardPageMeta } from "@/utils/AuthGuard";
import { routes } from "vue-router/auto/routes";

import { ViteSSG } from "vite-ssg";
import type { Router } from "vue-router/auto";
export let router: Router;
export const createApp = ViteSSG(
  {
    setup: () => {
      provide(DefaultApolloClient, apolloClient);
      onBeforeMount(async () => await useAuth().fetchCurrentActor());
    },
    render: () => h(App),
  },
  {
    routes
  },
  ({ app, router: _router }) => {
    app.use(vuetify);
    app.use(apolloProvider);
    app.use(createPinia());
    app.use($i18n);

    // AuthGuard-Middleware
    _router.beforeEach(async (to) => {
      const meta = to.meta as AuthGuardPageMeta;
      const { permissions } = await useAuth().user();
      if (!!meta.access) {
        const access = await meta
          .access()
          .then((required) => accessGranted(required, permissions));
        if (!access) {
          return {
            path: "/login",
            query: { next: to.path },
          };
        }
      }
    });
    router = _router
  }
)


// app.mount("#app");
