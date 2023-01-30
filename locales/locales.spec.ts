import * as translationsDE from "./de-DE.json";
import * as translationsEN from "./en-US.json";

type translation = { [key: string]: translation | string };

describe("locales", () => {
  it("has valid types", () => {
    expect(isTranslation(translationsEN)).toBe(true);
    expect(isTranslation(translationsDE)).toBe(true);
  });
  it("has same ids", () => {
    expect(checkForSameIds(translationsEN, translationsDE)).toBe(true);
  });
  it("has sorted ids", () => {
    expect(isSorted(translationsEN)).toBe(true);
  });
});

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

const isSorted = (translation: translation) => {
  const keys = Object.keys(translation);
  for (let i = 1; i < keys.length; i++) {
    if (keys[i - 1] > keys[i]) return false;
  }
  for (const key of keys) {
    const next = translation[key];
    if (!(typeof next === "string")) {
      if (!isSorted(next)) return false;
    }
  }
  return true;
};

const checkForSameIds = (
  trans1: translation | string,
  trans2: translation | string
) => {
  if (typeof trans1 === "string" || typeof trans2 === "string") {
    return typeof trans2 === typeof trans1;
  } else {
    const keys1 = Object.keys(trans1);
    const keys2 = Object.keys(trans2);
    if (keys1.join(",") !== keys2.join(",")) {
      return false;
    } else {
      for (const key of keys1) {
        if (!checkForSameIds(trans1[key], trans2[key])) {
          return false;
        }
      }
    }
    return true;
  }
};
