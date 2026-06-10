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
  aliases: {
    VBtnPrimary: VBtn,
  },
  defaults: {
    VChip: {
      variant: "flat",
      selectedClass: "bg-primary text-on-primary",
    },
    VChipGroup: {
      variant: "flat",
      selectedClass: "bg-primary text-on-primary",
    },
    // Optional: This configures standalone chips if you use the 'selected' prop manually
  },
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
    defaultTheme: "dark",
    variations: {
      colors: ["primary", "secondary", "tertiary"],
      lighten: 5,
      darken: 5,
    },
    themes: themes,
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
import { VBtn } from "vuetify/lib/components/index.js";
import { registerLogger } from "./plugins/logging";
import { themes } from "./theme.js";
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
