import * as translationsDe from "./locales/de-DE.json";
import * as translationsEn from "./locales/en-US.json";

const runtimeConfig = {
  public: {
    daysAuthCookieValid: 7,
  },
};

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  runtimeConfig,
  nitro: {},
  modules: ["@nuxtjs/apollo", "@nuxtjs/i18n"],
  css: ["vuetify/lib/styles/main.sass"],
  build: {
    transpile: ["vuetify", "ts-invariant/process", "graphql"],
  },
  vite: {
    define: {
      "process.env.DEBUG": "false",
      // bugfix for apollo https://github.com/apollographql/apollo-client/issues/8674
      __DEV__: false,
    },
  },
  plugins: [{ src: "~/plugins/cart/index.ts", mode: "client" }],
  app: {
    head: {
      //TODO Translate
      title: "FSMI Klausurenverkauf",
      link: [
        {
          rel: "apple-touch-icon",
          sizes: "180x180",
          href: "/apple-touch-icon.png",
        },
        {
          rel: "icon",
          type: "image/png",
          sizes: "32x32",
          href: "/favicon-32x32.png",
        },
        {
          rel: "icon",
          type: "image/png",
          sizes: "16x16",
          href: "/favicon-16x16.png",
        },
        { rel: "manifest", href: "/site.webmanifest" },
      ],
      meta: [{ name: "theme-color", content: "#ffffff" }],
    },
  },
  apollo: {
    clients: {
      default: {
        httpEndpoint:
          process.env.BACKEND_URL ??
          "https://api.squeak-test.fsmi.uni-karlsruhe.de/",
      },
    },
  },
  i18n: {
    locales: ["en", "de"],
    defaultLocale: "en",
    vueI18n: {
      fallbackLocale: "en",
      messages: {
        en: translationsEn,
        de: translationsDe,
      },
    },
  },
});
