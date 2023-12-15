export type LanguageData = {
  icon: string;
  translation: string;
};
export const Language: { [code: string]: LanguageData } = {
  "de-DE": {
    icon: "🇩🇪",
    translation: "Deutsch",
  },
  "en-US": {
    icon: "🇬🇧",
    translation: "English",
  },
};

/**
 * Returns the given Date formatted using toLocaleDateString()
 * with some custom options applied, especially 2-digit months.
 * Also takes the current UI language into account.
 *
 * @param date Date to format
 * @returns Date.toLocaleDateString()-formatted date
 */
// export const toCustomLocaleDateString = (date: Date) => {
//   const $t = useNuxtApp().$i18n.t;

//   return date.toLocaleDateString($t("bcp47"), {
//     day: "2-digit",
//     month: "2-digit",
//     year: "numeric",
//   });
// };

/**
 * Returns the given Date formatted using toLocaleDateString()
 * with some custom options applied, especially 2-digit months.
 * Also takes the current UI language into account.
 *
 * @param date Date to format
 * @returns Date.toLocaleDateString()-formatted date
 */
// export const toCustomLocaleDateTimeString = (date: Date) => {
//   const $t = useNuxtApp().$i18n.t;

//   return date.toLocaleDateString($t("bcp47"), {
//     minute: "2-digit",
//     hour: "2-digit",
//     day: "2-digit",
//     month: "2-digit",
//     year: "numeric",
//   });
// };
