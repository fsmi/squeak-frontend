import { firstSemester } from "@/config/constants";

type Digit = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type Semester = `${"W" | "S"}S 20${Digit}${Digit}`;
export const semesterComparator = (a: string, b: string) => {
  if (Number(a.substring(2)) < Number(b.substring(2))) {
    return -1;
  } else if (Number(a.substring(2)) > Number(b.substring(2))) {
    return 1;
  } else {
    return a[0] < b[0] ? -1 : 1;
  }
};

export const formatSemester: (semester: string) => Semester = (semester) => {
  const groups = /((?:W|S)S)\s?(\d{4})/.exec(semester);
  if (!groups || groups.length != 3) {
    throw Error(`Invalid semester ${semester}`);
  }
  return `${groups[1]} ${groups[2]}` as Semester;
};

export const currentSemester: () => Semester = () => {
  const date = new Date();
  const month = date.getMonth();
  const year = date.getFullYear();
  return (
    month < 4 ? `WS ${year - 1}` : month < 10 ? `SS ${year}` : `WS ${year}`
  ) as Semester;
};

export const succSemester: (start: Semester) => Semester = (start) => {
  const year = Number(start.slice(-4));
  return (start[0] === "W" ? `SS ${year + 1}` : `WS ${year}`) as Semester;
};

export function* generateSemester(start?: Semester, end?: Semester) {
  const endSemester = end ?? currentSemester();
  let current = start ?? firstSemester;
  yield current;
  while (endSemester !== current) {
    current = succSemester(current);
    yield current;
  }
}

export const validSemesters = (start?: Semester, end?: Semester) =>
  Array.from(generateSemester(start, end));

export function isSemester(value: string): value is Semester {
  return /(?:W|S)S \d{4}/.exec(value)?.[0] !== undefined;
}

export function isSemesterWithoutSpace(value: string): boolean {
  return /(?:W|S)S\d{4}/.exec(value)?.[0] !== undefined;
}

export function trimSpaceSemester(value: Semester): string {
  return `${value.substring(0, 2)}${value.substring(3)}`;
}

export function addSpaceToSemester(value: string): Semester | undefined {
  if (isSemesterWithoutSpace(value)) {
    return `${value.substring(0, 2)} ${value.substring(2)}` as Semester;
  } else {
    return undefined;
  }
}
