import { DocumentType } from "@/model/generated/graphql";
import type { PerDocument } from "@/utils/DocumentType";
import { getDocumentMetadata } from "@/utils/Metadata";
import type { Metadata } from "@/utils/MetadataOperation";
import { defineStore } from "pinia";

export const useMetadata = defineStore({
  id: "metadata",
  state: () => ({
    metadatas: {} as Partial<PerDocument<Metadata[]>>,
  }),
  actions: {
    metadata(document: DocumentType) {
      if (this.metadatas[document] === undefined) {
        this.metadatas[document] = getDocumentMetadata(document).metadata.value;
      }
      return this.metadatas[document];
    },
  },
});
