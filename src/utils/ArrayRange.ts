export const arrayRange = (
  start: number,
  stop: number,
  step: number = 1,
  inclusive: boolean = true,
) =>
  Array.from(
    { length: (stop - start) / step + (inclusive ? 1 : 0) },
    (value, index) => start + index * step,
  );
