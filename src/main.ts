import { createApp, h, onBeforeMount, provide } from "vue";
import App from "./App.vue";
import router from "./router";

// i18n
import { $i18n } from "@/i18n";
import { useI18n } from "vue-i18n";

// Vuetify
import LuxonAdapter from "@date-io/luxon";
import { createVuetify } from "vuetify";
import { aliases, mdi } from "vuetify/iconsets/mdi-svg";
import { createVueI18nAdapter } from "vuetify/locale/adapters/vue-i18n";
import "vuetify/styles";

const luxon = new LuxonAdapter();

export type vuetifyColors = "error" | "info" | "success" | "warning";
const vuetify = createVuetify({
  locale: {
    // @ts-ignore
    adapter: createVueI18nAdapter({ i18n: $i18n, useI18n }),
  },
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
  date: {
    adapter: luxon,
  },
});

// Pinia
import { createPinia } from "pinia";

// Apollo
import { DefaultApolloClient } from "@vue/apollo-composable";
import { apolloClient, apolloProvider } from "./apollo";

import { useAuth } from "@/stores/auth";
import { registerLogger } from "./plugins/logging";
const app = createApp({
  setup: () => {
    provide(DefaultApolloClient, apolloClient);

    onBeforeMount(async () => await useAuth().fetchCurrentActor());
  },
  render: () => h(App),
});

app.use(createPinia());
app.use(router);
app.use(vuetify);
app.use(apolloProvider);
app.use($i18n);
registerLogger(app);

app.mount("#app");
