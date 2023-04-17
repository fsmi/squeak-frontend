export const getCombinedNameString = (
  array?: { displayName: string }[]
): string =>
  array
    ?.map((entry) => entry.displayName)
    .sort()
    .join(", ") || "";

export const getCombinedIds = (array?: { id: string }[]): string[] =>
  array?.map((entry) => entry.id) || [];

export const moneyValueToString = (moneyValue: number) =>
  (moneyValue / 100000).toLocaleString() + "€";
