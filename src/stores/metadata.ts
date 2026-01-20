import { DocumentType } from "@/model/generated/graphql";
import type { PerDocument } from "@/utils/DocumentType";
import { getDocumentMetadata } from "@/utils/Metadata";
import type { Metadata } from "@/utils/MetadataOperation";
import { defineStore } from "pinia";
import type { Ref } from "vue";

export const useMetadata = defineStore({
  id: "metadata",
  state: () => ({
    metadatas: {
      [DocumentType.OralExam]: getDocumentMetadata(DocumentType.OralExam)
        .metadata,
      [DocumentType.OralReexam]: getDocumentMetadata(DocumentType.OralReexam)
        .metadata,
      [DocumentType.WrittenExam]: getDocumentMetadata(DocumentType.WrittenExam)
        .metadata,
      [DocumentType.WrittenMock]: getDocumentMetadata(DocumentType.WrittenMock)
        .metadata,
      [DocumentType.WrittenTranscript]: getDocumentMetadata(
        DocumentType.WrittenTranscript,
      ).metadata,
    } as PerDocument<Ref<Metadata[]>>,
  }),
  actions: {
    metadata(document: DocumentType) {
      return this.metadatas[document];
    },
  },
});
