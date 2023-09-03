import { defineI18nConfig } from "#i18n";
import * as translationsDe from "~/locales/de-DE.json";
import * as translationsEn from "~/locales/en-US.json";

export default defineI18nConfig(() => ({
  legacy: false,
  fallbackLocale: "en",
  messages: {
    en: translationsEn,
    de: translationsDe,
  },
}));
