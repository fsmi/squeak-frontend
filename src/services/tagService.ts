import type { Examiner, Faculty, Lecture } from "@/model/generated/graphql";
import {
  mdiAccount,
  mdiAccountRemove,
  mdiFileDocument,
  mdiFileDocumentRemove,
  mdiOfficeBuilding,
} from "@mdi/js";

export enum SearchOptionType {
  Examiner = "Examiner",
  Lecture = "Lecture",
  ExaminerUnvalidated = "ExaminerUnvalidated",
  LectureUnvalidated = "LectureUnvalidated",
  Faculty = "Faculty",
}

export type TagSearchOption = {
  name: string;
  id: string;
  aliases?: string[];
  type: SearchOptionType;
};

export interface TagData {
  examiners: ExaminerTagData[];
  lectures: LectureTagData[];
  faculties: FacultyTagData[];
}

type LectureTagData = Pick<Lecture, "id" | "displayName" | "aliases"> &
  Partial<Pick<Lecture, "validated">>;

type ExaminerTagData = Pick<Examiner, "id" | "displayName"> &
  Partial<Pick<Examiner, "validated">>;

type FacultyTagData = Pick<Faculty, "id" | "displayName">;

export const getTagsFromLectures = (
  lectures: LectureTagData[],
): TagSearchOption[] => {
  return lectures.map((lecture) => ({
    name: lecture.displayName,
    id: lecture.id,
    type: lecture.validated
      ? SearchOptionType.Lecture
      : SearchOptionType.LectureUnvalidated,
    aliases: lecture.aliases,
  }));
};

export const getTagsFromExaminers = (
  examiners: ExaminerTagData[],
): TagSearchOption[] => {
  return examiners.map((examiner) => ({
    name: examiner.displayName,
    id: examiner.id,
    type: examiner.validated
      ? SearchOptionType.Examiner
      : SearchOptionType.ExaminerUnvalidated,
  }));
};

export const getTagsFromFaculty = (
  faculties: FacultyTagData[],
): TagSearchOption[] => {
  return faculties.map((faculty) => ({
    name: faculty.displayName,
    id: faculty.id,
    type: SearchOptionType.Faculty,
  }));
};

export const getTagsFromData = (data: TagData): TagSearchOption[] => {
  return [
    ...getTagsFromFaculty(data.faculties),
    ...getTagsFromLectures(data.lectures),
    ...getTagsFromExaminers(data.examiners),
  ];
};

export const getIconForTag = <T extends { type: SearchOptionType }>(tag: T) => {
  const iconFromTag: { [tagType in SearchOptionType]: string } = {
    [SearchOptionType.Lecture]: mdiFileDocument,
    [SearchOptionType.Examiner]: mdiAccount,
    [SearchOptionType.LectureUnvalidated]: mdiFileDocumentRemove,
    [SearchOptionType.ExaminerUnvalidated]: mdiAccountRemove,
    [SearchOptionType.Faculty]: mdiOfficeBuilding,
  };
  return iconFromTag[tag.type];
};

export const getColorForTag = <T extends { type: SearchOptionType }>(
  tag: T,
) => {
  const colorFromTag: { [tagType in SearchOptionType]: string } = {
    [SearchOptionType.Lecture]: "secondary",
    [SearchOptionType.Examiner]: "tertiary",
    [SearchOptionType.LectureUnvalidated]: "error",
    [SearchOptionType.ExaminerUnvalidated]: "error",
    [SearchOptionType.Faculty]: "",
  };
  return colorFromTag[tag.type];
};
