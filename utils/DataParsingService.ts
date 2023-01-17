export const getCombinedNameString = (
  array?: { displayName: string }[]
): string => array?.map((entry) => entry.displayName).join(", ") || "";

export const getCombinedIds = (array?: { id: string }[]): string[] =>
  array?.map((entry) => entry.id) || [];
