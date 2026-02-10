import { createI18n } from "vue-i18n";
import translationsDe from "./locales/de-DE.js";
import translationsEn from "./locales/en-US.js";

export const $i18n = createI18n({
  legacy: false,
  fallbackLocale: "en-US",
  messages: {
    "en-US": translationsEn,
    "de-DE": translationsDe,
  },
  missing: (locale, key) => {
    console.warn(`Missing translation: ${key} for ${locale}`);
    return key;
  },
  datetimeFormats: {
    "de-DE": {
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
    "en-US": {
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
});
