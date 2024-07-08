import { DocumentType } from "@/model/generated/graphql";
import type { FilterValue, Metadata } from "@/utils/MetadataOperation";
import { defineStore } from "pinia";

export const EmptyDocumentMetadataFilter = Object.values(DocumentType).reduce(
  (acc, k) => {
    return { [k]: {}, ...acc };
  },
  {},
) as DocumentMetadataFilter;

export type DocumentMetadataFilter = {
  [key in DocumentType]: { [key: string]: FilterValue<Metadata> };
};

export const useMetadataFilter = defineStore({
  id: "metadataFilter",
  state: () => ({ filters: EmptyDocumentMetadataFilter }),
  actions: {
    set(document: DocumentType, key: string, filter: FilterValue<Metadata>) {
      this.filters[document][key] = filter;
    },
    replace(
      document: DocumentType,
      filters: { [key: string]: FilterValue<Metadata> },
    ) {
      Object.assign(this.filters[document], filters);
    },
    reset(document: DocumentType) {
      this.filters[document] = {};
    },
    remove(document: DocumentType, key: string) {
      delete this.filters[document][key];
    },
  },
  getters: {
    get:
      ({ filters }) =>
      (document: DocumentType) =>
        filters[document],
  },
});
