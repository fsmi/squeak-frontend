import { DocumentType } from "@/model/generated/graphql";
import type { PerDocument } from "./DocumentType";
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
    },
    { key: "grade", operation: EqualFilterOperation },
    { key: "participation", operation: EqualFilterOperation },
    { key: "degree", operation: EqualFilterOperation },
  ],
  [DocumentType.OralReexam]: [
    {
      key: "exam_kind",
      operation: EqualFilterOperation,
    },
    { key: "passed", operation: EqualFilterOperation },
    { key: "preparation", operation: EqualFilterOperation },
    { key: "degree", operation: EqualFilterOperation },
  ],
  [DocumentType.WrittenExam]: [],
  [DocumentType.WrittenMock]: [],
};
