import { AutocompleteOption } from "~/utils/autocomplete";

export enum SearchOptionType {
  Examiner = "Examiner",
  Lecture = "Lecture",
}

export type TagSearchOption = AutocompleteOption & {
  type: SearchOptionType;
};

export interface TagData {
  examiners: ExaminerTagData[];
  lectures: LectureTagData[];
}

interface LectureTagData {
  id: string;
  displayName: string;
  aliases: string[];
}

interface ExaminerTagData {
  id: string;
  displayName: string;
}

export const getTagsFromLecture = (
  lecture: LectureTagData
): TagSearchOption[] => {
  return [
    {
      title: lecture.displayName,
      name: lecture.displayName,
      value: lecture.id,
      type: SearchOptionType.Lecture,
    },
    ...lecture.aliases.map((alias) => ({
      title: alias,
      name: alias,
      value: lecture.id,
      type: SearchOptionType.Lecture,
    })),
  ];
};

export const getTagsFromLectures = (
  lectures: LectureTagData[]
): TagSearchOption[] => {
  return lectures.flatMap((lecture) => {
    return getTagsFromLecture(lecture);
  });
};

export const getTagsFromExaminers = (
  examiners: ExaminerTagData[]
): TagSearchOption[] => {
  return examiners.map((examiner) => ({
    title: examiner.displayName,
    name: examiner.displayName,
    value: examiner.id,
    type: SearchOptionType.Examiner,
  }));
};

export const getTagsFromData = (data: TagData): TagSearchOption[] => {
  return [
    ...getTagsFromLectures(data.lectures),
    ...getTagsFromExaminers(data.examiners),
  ];
};
