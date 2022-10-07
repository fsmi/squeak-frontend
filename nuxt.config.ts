import "@nuxt3/apollo-module";

const runtimeConfig = {
  public: {
    daysAuthCookieValid: 7,
  },
};

// https://v3.nuxtjs.org/api/configuration/nuxt.config
export default defineNuxtConfig({
  runtimeConfig,
  buildModules: ["@nuxt3/apollo-module"],
  nitro: {},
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
  apollo: {
    clientConfigs: {
      default: {
        uri: "https://api.squeak-test.fsmi.uni-karlsruhe.de/",
        authenticationType: "Bearer",
      },
    },
    cookieAttributes: {
      expires: runtimeConfig.public.daysAuthCookieValid,
      secure: true,
    },
  },
  meta: {
    title: "FSMI Klausurenverkauf",
  },
  head: {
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
});
