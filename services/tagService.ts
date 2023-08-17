import { Examiner, Lecture } from "~/model/generated/graphql";

export enum SearchOptionType {
  Examiner = "Examiner",
  Lecture = "Lecture",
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

type LectureTagData = Pick<Lecture, "id" | "displayName" | "aliases">;

type ExaminerTagData = Pick<Examiner, "id" | "displayName">;

export const getTagsFromLectures = (
  lectures: LectureTagData[],
): TagSearchOption[] => {
  return lectures.map((lecture) => ({
    name: lecture.displayName,
    id: lecture.id,
    type: SearchOptionType.Lecture,
    aliases: lecture.aliases,
  }));
};

export const getTagsFromExaminers = (
  examiners: ExaminerTagData[],
): TagSearchOption[] => {
  return examiners.map((examiner) => ({
    name: examiner.displayName,
    id: examiner.id,
    type: SearchOptionType.Examiner,
  }));
};

export const getTagsFromData = (data: TagData): TagSearchOption[] => {
  return [
    ...getTagsFromLectures(data.lectures),
    ...getTagsFromExaminers(data.examiners),
  ];
};
