import { $i18n } from "@/../i18n.config";
import { computed } from "vue";
import type { IntlDateTimeFormat } from "vue-i18n";

export const $t = $i18n.global.t;
export { $i18n } from "@/../i18n.config";
export const $locale = $i18n.global.locale;

export const $dateTimeLocale = computed(() => $i18n.global.datetimeFormats.value[$locale.value])
