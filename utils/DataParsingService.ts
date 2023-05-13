export const getCombinedNameString = (
  array?: { displayName: string }[] | null
): string =>
  array
    ?.map((entry) => entry.displayName)
    .filter((entry, i, self) => i === self.indexOf(entry))
    .sort()
    .join(", ") || "";

export const getCombinedIds = (array?: { id: string }[]): string[] =>
  array?.map((entry) => entry.id) || [];

export const moneyValueToString = (moneyValue?: number | null): string =>
  ((moneyValue ?? 0) / 100000).toFixed(2) + " €";
