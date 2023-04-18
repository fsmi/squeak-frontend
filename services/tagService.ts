export enum SearchOptionType {
  Examiner = "Examiner",
  Lecture = "Lecture",
}

export type TagSearchOption = {
  name: string;
  id: string;
  alias?: string;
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
      name: lecture.displayName,
      id: lecture.id,
      type: SearchOptionType.Lecture,
    },
    ...lecture.aliases.map((alias) => ({
      name: alias,
      alias: lecture.displayName,
      id: lecture.id,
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
