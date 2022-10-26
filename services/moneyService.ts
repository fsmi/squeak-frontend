export const moneyValueToString = (moneyValue: number) =>
  (moneyValue / 100000).toLocaleString() + "€";
