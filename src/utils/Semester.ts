type Digit = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Semester = `WS20${Digit}${Digit}`;
export const semesterComparator = (a: string, b: string) => {
  if (Number(a.substring(2)) < Number(b.substring(2))) {
    return -1;
  } else if (Number(a.substring(2)) > Number(b.substring(2))) {
    return 1;
  } else {
    return a[0] < b[0] ? -1 : 1;
  }
};
