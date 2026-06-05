import { defaultAbbreviationLength } from "@/config/constants";

export const abbreviate = (
  text: string,
  length: number = defaultAbbreviationLength,
) => {
  if (text.length > length) {
    return text.substring(0, length - 3) + "\u2026";
  } else {
    return text;
  }
};
