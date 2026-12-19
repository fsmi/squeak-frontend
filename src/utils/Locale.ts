import { $t } from "@/i18n";

export type LanguageKeys = "de-DE" | "en-GB";
export type LanguageCodes = LanguageKeys extends `${infer T}-${infer _U}`
  ? T
  : never;
export type LanguageData = {
  icon: string;
  translation: string;
  code: string;
};
export const Language: { [Key in LanguageKeys]: LanguageData } = {
  "de-DE": {
    icon: "🇩🇪",
    translation: "Deutsch",
    code: "de",
  },
  "en-GB": {
    icon: "🇬🇧",
    translation: "English",
    code: "en",
  },
};

export const toAPILanguageCode: (code: LanguageKeys) => LanguageCodes = (
  code,
) => code.substring(0, 2) as LanguageCodes;
export const toAPILanguageCodes: (code: LanguageKeys[]) => LanguageCodes[] = (
  codes,
) => codes.map((code) => toAPILanguageCode(code));
export const fromAPILanguageCode: (code: LanguageCodes) => LanguageKeys = (
  code,
) =>
  Object.keys(Language).find((lang) => lang.startsWith(code))! as LanguageKeys;

export const fromAPILanguageCodes: (
  codes: LanguageCodes[],
) => LanguageKeys[] = (codes) =>
  codes ? codes.map((code) => fromAPILanguageCode(code)) : [];

/**
 * Returns the given Date formatted using toLocaleDateString()
 * with some custom options applied, especially 2-digit months.
 * Also takes the current UI language into account.
 *
 * @param date Date to format
 * @returns Date.toLocaleDateString()-formatted date
 */
export const toCustomLocaleDateString = (date: Date) => {
  return date.toLocaleDateString($t("bcp47"), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

/**
 * Returns the given Date formatted using toLocaleDateString()
 * with some custom options applied, especially 2-digit months.
 * Also takes the current UI language into account.
 *
 * @param date Date to format
 * @returns Date.toLocaleDateString()-formatted date
 */
export const toCustomLocaleDateTimeString = (
  date: Date,
  options?: { long?: boolean } & Parameters<typeof date.toLocaleDateString>[1],
) => {
  if (options?.long === true) {
    return date.toLocaleDateString($t("bcp47"), {
      minute: "2-digit",
      hour: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      weekday: "long",
    });
  } else if (
    options !== undefined &&
    Object.keys(options).filter((k) => k !== "long").length > 0
  ) {
    return date.toLocaleDateString($t("bcp47"), options);
  } else {
    return date.toLocaleDateString($t("bcp47"), {
      minute: "2-digit",
      hour: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }
};
