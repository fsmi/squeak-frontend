import { mdiMessage, mdiMessagePlus, mdiPencil, mdiPencilPlus } from "@mdi/js";

export enum DocumentType {
  WRITTEN_EXAM = "WRITTEN_EXAM",
  WRITTEN_MOCK = "WRITTEN_MOCK",
  ORAL_EXAM = "ORAL_EXAM",
  ORAL_REEXAM = "ORAL_REEXAM",
}

export const DocumentTypeToIcon: { [key in DocumentType]: string } = {
  [DocumentType.WRITTEN_EXAM]: mdiPencil,
  [DocumentType.WRITTEN_MOCK]: mdiPencilPlus,
  [DocumentType.ORAL_EXAM]: mdiMessage,
  [DocumentType.ORAL_REEXAM]: mdiMessagePlus,
};

export const DocumentTypeToDiplayName: { [key in DocumentType]: string } = {
  [DocumentType.WRITTEN_EXAM]: "Klausur",
  [DocumentType.WRITTEN_MOCK]: "Probeklausur",
  [DocumentType.ORAL_EXAM]: "Mündliche Prüfung",
  [DocumentType.ORAL_REEXAM]: "Nachprüfung",
};
