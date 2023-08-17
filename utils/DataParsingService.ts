export const getCombinedNames = (
  array?: { displayName: string }[] | null,
): string[] => array?.map((entry) => entry.displayName) || [];

export const getCombinedNameString = (
  array?: { displayName: string }[] | null,
): string =>
  getCombinedNames(array)
    .filter((entry, i, self) => i === self.indexOf(entry))
    .sort()
    .join(", ") || "";

export const getCombinedIds = (array?: { id: string }[] | null): string[] =>
  array?.map((entry) => entry.id) || [];

export const moneyValueToString = (moneyValue?: number | null): string =>
  ((moneyValue ?? 0) / 100000).toFixed(2) + " €";

export const uniq = <T>(array: T[]): T[] => {
  const seen: { [key: string]: boolean } = {};
  return array.filter(function (item) {
    if (item === undefined || item === null) return false;
    return seen.hasOwnProperty(JSON.stringify(item))
      ? false
      : (seen[JSON.stringify(item)] = true);
  });
};

export const isObject = (value: unknown): value is object => {
  return value !== null && value !== undefined && typeof value === "object";
};
