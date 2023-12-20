import { DocumentType } from "@/model/generated/graphql";
import type { PerDocument } from "./DocumentType";
import { grades } from "./Grades";
import {
  EqualFilterOperation,
  type FilterOperation,
} from "./MetadataOperation";

export type ExplicitMetadataDisplay = {
  key: string;
  operation: FilterOperation;
  items?: unknown[];
};

export const examFilters: PerDocument<ExplicitMetadataDisplay[]> = {
  [DocumentType.OralExam]: [
    {
      key: "exam_kind",
      operation: EqualFilterOperation,
      items: ["Bachelorprüfung", "Masterprüfung"],
    },
    { key: "grade", operation: EqualFilterOperation, items: grades },
    { key: "participation", operation: EqualFilterOperation },
    { key: "degree", operation: EqualFilterOperation },
    {
      key: "course_list",
      operation: EqualFilterOperation,
      items: [
        "course_list._fields.courses",
        "course_list._fields.instructors",
        "course_list._fields.year",
        "course_list._fields.attendance",
      ],
    },
  ],
  [DocumentType.OralReexam]: [
    {
      key: "exam_kind",
      operation: EqualFilterOperation,
      items: ["Bachelorprüfung", "Masterprüfung"],
    },
    { key: "passed", operation: EqualFilterOperation },
    { key: "preparation", operation: EqualFilterOperation },
    { key: "degree", operation: EqualFilterOperation },
    {
      key: "course_list",
      operation: EqualFilterOperation,
      items: [
        "course_list._fields.courses",
        "course_list._fields.instructors",
        "course_list._fields.year",
        "course_list._fields.attendance",
      ],
    },
  ],
  [DocumentType.WrittenExam]: [],
  [DocumentType.WrittenMock]: [],
};
