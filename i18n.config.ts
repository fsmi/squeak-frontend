import * as translationsEn from "~/locales/en-US.json";
import * as translationsDe from "~/locales/de-DE.json";
import { defineI18nConfig } from "#i18n";

export default defineI18nConfig(() => ({
  legacy: false,
  fallbackLocale: "en",
  messages: {
    en: translationsEn,
    de: translationsDe,
  },
}));
