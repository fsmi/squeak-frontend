import { DocumentType } from "@/model/generated/graphql";
import type { FilterValue, Metadata } from "@/utils/MetadataOperation";
import { defineStore } from "pinia";

const TAG = "MetadataFilterStore";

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
      info(TAG, `Metadatafilter ${key} added to ${document}`, { filter });
      this.filters[document][key] = filter;
    },
    replace(
      document: DocumentType,
      filters: { [key: string]: FilterValue<Metadata> },
    ) {
      info(TAG, `Metadatafilter of ${document} replaced`, filters);
      debug(TAG, `old filters`, this.filters[document]);
      Object.assign(this.filters[document], filters);
    },
    reset(document: DocumentType) {
      info(TAG, `Metadatafilter of ${document} resetted`);
      debug(TAG, `old filters`, this.filters[document]);
      this.filters[document] = {};
    },
    remove(document: DocumentType, key: string) {
      info(TAG, `Metadatafilter ${key} removed from ${document}`, {
        filter: this.filters[document][key],
      });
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
