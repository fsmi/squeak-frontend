import { defineI18nConfig } from "#i18n";
import translationsDe from "~/locales/de-DE.json";
import translationsEn from "~/locales/en-US.json";

export default defineI18nConfig(() => ({
  legacy: false,
  fallbackLocale: "en",
  messages: {
    en: translationsEn,
    de: translationsDe,
  },
  datetimeFormats: {
    de: {
      short: {
        day: "numeric",
        month: "short",
        year: "numeric",
      },
      time: {
        hour: "numeric",
        minute: "numeric",
      },
      long: {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "numeric",
      },
    },
    en: {
      short: {
        year: "numeric",
        month: "short",
        day: "numeric",
      },
      time: {
        hour: "numeric",
        minute: "numeric",
      },
      long: {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
      },
    },
  },
}));
