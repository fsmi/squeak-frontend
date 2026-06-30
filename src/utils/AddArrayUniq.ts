export const newUniqueArrayWith = <T>(array: T[], entry: T): T[] =>
  Object.keys(Object.fromEntries([...array, entry].map((x) => [x, x]))) as T[];
