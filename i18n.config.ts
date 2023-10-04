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
}));
