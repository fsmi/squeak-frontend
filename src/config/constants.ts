import { toMoneyValue } from "@/utils/DataParsingService";
import type { Semester } from "@/utils/Semester";

export const secondsInADay = 86400;
export const highDonationLimit = toMoneyValue(5)[0];
export const firstSemester: Semester = 'WS 2013';
