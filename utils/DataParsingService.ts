export const getCombinedNameString = (
  array?: { displayName: string }[]
): string => array?.map((entry) => entry.displayName).join(", ") || "";
