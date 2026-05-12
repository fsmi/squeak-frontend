import { describe, expect, it } from "vitest";
import DE from "./de-DE.js";
import EN from "./en-US.js";

const translationsDE = Object.fromEntries(
  Object.entries(DE).filter(([key]) => !key.startsWith("$")),
);
const translationsEN = Object.fromEntries(
  Object.entries(EN).filter(([key]) => !key.startsWith("$")),
);

type translation = { [key: string]: translation | string };

describe("locales", () => {
  it("has valid types", () => {
    const isTranslation = (translation: translation) => {
      const keys = Object.keys(translation);
      for (const key of keys) {
        const next = translation[key];
        if (!(typeof next === "string")) {
          if (!isTranslation(next)) return false;
        }
      }
      return true;
    };

    expect(isTranslation(translationsEN)).toBe(true);
    expect(isTranslation(translationsDE)).toBe(true);
  });

  it("has same ids", () => {
    const checkForSameIds = (
      trans1: translation | string,
      trans2: translation | string,
    ) => {
      if (typeof trans1 === "string" || typeof trans2 === "string") {
        expect(typeof trans2).toBe(typeof trans1);
      } else {
        const keys1 = Object.keys(trans1);
        const keys2 = Object.keys(trans2);
        expect(keys1.join(",")).toBe(keys2.join(","));
        for (const key of keys1) {
          checkForSameIds(trans1[key], trans2[key]);
        }
      }
    };

    checkForSameIds(translationsEN, translationsDE);
  });

  it("has sorted ids", () => {
    const checkIfSorted = (translation: translation) => {
      const keys = Object.keys(translation).filter((key) => key !== "$vuetify");
      expect(keys).toStrictEqual([...keys].sort());
      for (const key of keys) {
        const next = translation[key];
        if (!(typeof next === "string")) {
          checkIfSorted(next);
        }
      }
    };

    checkIfSorted(translationsEN);
  });
});
