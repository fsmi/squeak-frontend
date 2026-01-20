import { DocumentType } from "@/model/generated/graphql";
import {
  mdiMessage,
  mdiMessagePlus,
  mdiPencil,
  mdiPencilPlus,
  mdiTranscribe,
} from "@mdi/js";
import clone from "nanoclone";

export type PerDocument<T> = {
  [key in DocumentType]: T;
};

export const defaultPerDocument = <T>(def: T) => ({
  [DocumentType.WrittenExam]: clone(def),
  [DocumentType.WrittenMock]: clone(def),
  [DocumentType.WrittenTranscript]: clone(def),
  [DocumentType.OralExam]: clone(def),
  [DocumentType.OralReexam]: clone(def),
});
export const DocumentTypeToIcon: { [key in DocumentType]: string } = {
  [DocumentType.WrittenExam]: mdiPencil,
  [DocumentType.WrittenMock]: mdiPencilPlus,
  [DocumentType.WrittenTranscript]: mdiTranscribe,
  [DocumentType.OralExam]: mdiMessage,
  [DocumentType.OralReexam]: mdiMessagePlus,
};

export const DocumentTypeToLocalizationId: { [key in DocumentType]: string } = {
  [DocumentType.WrittenExam]: "documents.typeLabels.singular.WrittenExam",
  [DocumentType.WrittenMock]: "documents.typeLabels.singular.WrittenMock",
  [DocumentType.WrittenTranscript]:
    "documents.typeLabels.singular.WrittenTranscript",
  [DocumentType.OralExam]: "documents.typeLabels.singular.OralExam",
  [DocumentType.OralReexam]: "documents.typeLabels.singular.OralReexam",
};

export const DocumentTypeToLocalizationIdPlural: {
  [key in DocumentType]: string;
} = {
  [DocumentType.WrittenExam]: "documents.typeLabels.plural.WrittenExam",
  [DocumentType.WrittenMock]: "documents.typeLabels.plural.WrittenMock",
  [DocumentType.WrittenTranscript]:
    "documents.typeLabels.plural.WrittenTranscript",
  [DocumentType.OralExam]: "documents.typeLabels.plural.OralExam",
  [DocumentType.OralReexam]: "documents.typeLabels.plural.OralReexam",
};
