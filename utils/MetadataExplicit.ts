import { DocumentType } from "~/model/generated/graphql";
import { FilterOperation } from "./MetadataOperation";
import { PerDocument } from "./DocumentType";

export type ExplicitMetadataDisplay = {
  key: string;
  operation: FilterOperation;
  items?: any[];
}

export const examFilters: PerDocument<ExplicitMetadataDisplay[]> = {
  [DocumentType.OralExam]: [
    { key: 'exam_kind', operation: EqualFilterOperation, items: ['Bachelorprüfung', 'Masterprüfung'] },
    { key: 'grade', operation: EqualFilterOperation, items: grades },
    { key: 'participation', operation: EqualFilterOperation },
    { key: 'degree', operation: EqualFilterOperation },
    { key: 'course_list', operation: EqualFilterOperation }
  ],
  [DocumentType.OralReexam]: [
    { key: 'exam_kind', operation: EqualFilterOperation, items: ['Bachelorprüfung', 'Masterprüfung'] },
    { key: 'passed', operation: EqualFilterOperation },
    { key: 'preparation', operation: EqualFilterOperation },
    { key: 'degree', operation: EqualFilterOperation },
    { key: 'course_list', operation: EqualFilterOperation }
  ],
  [DocumentType.WrittenExam]: [],
  [DocumentType.WrittenMock]: []
};