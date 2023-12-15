import { DocumentType } from "@/model/generated/graphql";
import type { FilterValue, Metadata } from "./MetadataOperation";
import { Observable } from "./Observer";

export const EmptyDocumentMetadataFilter = Object.values(DocumentType).reduce(
  (acc, k) => {
    return { [k]: [], ...acc };
  },
  {},
) as DocumentMetadataFilter;

export type DocumentMetadataFilter = {
  [key in DocumentType]: { [key: string]: FilterValue<Metadata<true>, true> };
};
export class MetadataFilter extends Observable<DocumentMetadataFilter> {
  constructor() {
    super(EmptyDocumentMetadataFilter);
  }

  public setFilter(
    document: DocumentType,
    key: string,
    filter: FilterValue<Metadata<true>, true>,
  ) {
    this.update((documents) => {
      documents[document][key] = filter;
      return documents;
    });
  }

  public addFilter(
    document: DocumentType,
    filters: { [key: string]: FilterValue<Metadata<true>, true> },
  ) {
    this.update((documents) => {
      Object.assign(documents[document], filters);
      return documents;
    });
  }

  public resetFilter(document: DocumentType) {
    this.update((documents) => {
      documents[document] = {};
      return documents;
    });
  }

  public removeFilter(document: DocumentType, key: string) {
    this.update((documents) => {
      delete documents[document][key];
      return documents;
    });
  }

  public getDocument(document: DocumentType) {
    return this.get()[document];
  }
}
