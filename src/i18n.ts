import { $i18n } from "@/../i18n.config";
import { useLocalStorage } from "@vueuse/core";
import { computed } from "vue";

export const $t = $i18n.global.t;
export { $i18n } from "@/../i18n.config";

function determineLocale(): "de-DE" | "en-US" | undefined {
  const locale = navigator.language;
  if (locale === "de-DE" || locale === "en-US") {
    return locale;
  } else {
    return undefined;
  }
}

export const $locale = useLocalStorage<(typeof $i18n.global.locale)["value"]>(
  "language",
  determineLocale() ?? $i18n.global.locale.value,
);

export const $dateTimeLocale = computed(
  () => $i18n.global.datetimeFormats.value[$locale.value],
);
