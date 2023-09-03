import {
  mdiAccount,
  mdiAccountRemove,
  mdiFileDocument,
  mdiFileDocumentRemove,
} from "@mdi/js";
import { Examiner, Lecture } from "~/model/generated/graphql";

export enum SearchOptionType {
  Examiner = "Examiner",
  Lecture = "Lecture",
  ExaminerUnvalidated = "ExaminerUnvalidated",
  LectureUnvalidated = "LectureUnvalidated",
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
}

type LectureTagData = Pick<Lecture, "id" | "displayName" | "aliases"> &
  Partial<Pick<Lecture, "validated">>;

type ExaminerTagData = Pick<Examiner, "id" | "displayName"> &
  Partial<Pick<Examiner, "validated">>;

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

export const getTagsFromData = (data: TagData): TagSearchOption[] => {
  return [
    ...getTagsFromLectures(data.lectures),
    ...getTagsFromExaminers(data.examiners),
  ];
};

export const getIconForTag = (tag: TagSearchOption) => {
  const iconFromTag: { [tagType in SearchOptionType]: string } = {
    [SearchOptionType.Lecture]: mdiFileDocument,
    [SearchOptionType.Examiner]: mdiAccount,
    [SearchOptionType.LectureUnvalidated]: mdiFileDocumentRemove,
    [SearchOptionType.ExaminerUnvalidated]: mdiAccountRemove,
  };
  return iconFromTag[tag.type];
};

export const getColorForTag = (tag: TagSearchOption) => {
  const colorFromTag: { [tagType in SearchOptionType]: string } = {
    [SearchOptionType.Lecture]: "primary",
    [SearchOptionType.Examiner]: "secondary",
    [SearchOptionType.LectureUnvalidated]: "red",
    [SearchOptionType.ExaminerUnvalidated]: "red",
  };
  return colorFromTag[tag.type];
};
