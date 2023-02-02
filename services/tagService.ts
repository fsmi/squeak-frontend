export enum TagType {
  Examiner = "Examiner",
  Lecture = "Lecture",
}

export class Tag {
  constructor(
    public name: string,
    public alias: string,
    public id: string,
    public type: TagType
  ) {}
}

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

export const getTagsFromLecture = (lecture: LectureTagData): Tag[] => {
  const tagArray: Tag[] = new Array(lecture.aliases.length + 1);
  tagArray[0] = new Tag(
    lecture.displayName,
    "",
    lecture.id + "",
    TagType.Lecture
  );
  lecture.aliases.forEach((value, index) => {
    tagArray[index + 1] = new Tag(
      value,
      lecture.displayName,
      lecture.id + "",
      TagType.Lecture
    );
  });
  return tagArray;
};

export const getTagsFromLectures = (lectures: LectureTagData[]): Tag[] => {
  let tags: Tag[] = [];
  lectures.forEach((value) => {
    tags = tags.concat(getTagsFromLecture(value));
  });
  return tags;
};

export const getTagFromExaminer = (examiner: ExaminerTagData): Tag => {
  return new Tag(examiner.displayName, "", examiner.id + "", TagType.Examiner);
};

export const getTagsFromExaminers = (examiners: ExaminerTagData[]): Tag[] => {
  const tags: Tag[] = [];
  examiners.forEach((value) => {
    tags.push(getTagFromExaminer(value));
  });
  return tags;
};

export const getTagsFromData = (data: TagData): Tag[] => {
  return getTagsFromLectures(data.lectures).concat(
    getTagsFromExaminers(data.examiners)
  );
};
