import { Examiner, Lecture } from "~/model/generated/graphql";

export enum TagType {
  Examiner = "Examiner",
  Lecture = "Lecture",
}

export type Tag = {
  name: string;
  id: string;
  aliases?: string[];
  type: TagType;
};

export interface TagData {
  examiners: ExaminerTagData[];
  lectures: LectureTagData[];
}

type LectureTagData = Pick<Lecture, "id" | "displayName" | "aliases">;

type ExaminerTagData = Pick<Examiner, "id" | "displayName">;

export const getTagsFromLectures = (
  lectures: LectureTagData[]
): Tag[] => {
  return lectures.map((lecture) => ({
    name: lecture.displayName,
    id: lecture.id,
    type: TagType.Lecture,
    aliases: lecture.aliases,
  }));
};

export const getTagsFromExaminers = (
  examiners: ExaminerTagData[]
): Tag[] => {
  return examiners.map((examiner) => ({
    name: examiner.displayName,
    id: examiner.id,
    type: TagType.Examiner,
  }));
};

export const getTagsFromData = (data: TagData): Tag[] => {
  return [
    ...getTagsFromLectures(data.lectures),
    ...getTagsFromExaminers(data.examiners),
  ];
};
