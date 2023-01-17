import { mdiMessage, mdiMessagePlus, mdiPencil, mdiPencilPlus } from "@mdi/js";
import { DocumentType } from "~/model/generated/graphql";

export const DocumentTypeToIcon: { [key in DocumentType]: string } = {
  [DocumentType.WrittenExam]: mdiPencil,
  [DocumentType.WrittenMock]: mdiPencilPlus,
  [DocumentType.OralExam]: mdiMessage,
  [DocumentType.OralReexam]: mdiMessagePlus,
};

export const DocumentTypeToDiplayName: { [key in DocumentType]: string } = {
  [DocumentType.WrittenExam]: "Klausur",
  [DocumentType.WrittenMock]: "Probeklausur",
  [DocumentType.OralExam]: "Mündliche Prüfung",
  [DocumentType.OralReexam]: "Nachprüfung",
};
