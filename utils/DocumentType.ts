import { mdiMessage, mdiMessagePlus, mdiPencil, mdiPencilPlus } from "@mdi/js";
import { DocumentType } from "~/model/generated/graphql";

export const DocumentTypeToIcon: { [key in DocumentType]: string } = {
  [DocumentType.WrittenExam]: mdiPencil,
  [DocumentType.WrittenMock]: mdiPencilPlus,
  [DocumentType.OralExam]: mdiMessage,
  [DocumentType.OralReexam]: mdiMessagePlus,
};

export const DocumentTypeToLocalizationId: { [key in DocumentType]: string } = {
  [DocumentType.WrittenExam]: "documents.typeLabels.WrittenExam",
  [DocumentType.WrittenMock]: "documents.typeLabels.WrittenMock",
  [DocumentType.OralExam]: "documents.typeLabels.OralExam",
  [DocumentType.OralReexam]: "documents.typeLabels.OralReexam",
};
