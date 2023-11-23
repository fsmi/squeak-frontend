import { DocumentType } from "~/model/generated/graphql";

export type DocumentMetadataFilter = {
    [key in DocumentType]: FilterValue<Metadata<true>, true>[];
};
export class MetadataFilter {

    private documents = Object.values(DocumentType).reduce((acc, k) => {
        return { [k]: [], ...acc };
      }, {}) as DocumentMetadataFilter;

    public setFilter(document: DocumentType, index: number, filter: FilterValue<Metadata<true>, true>) {
        this.documents[document][index] = filter
    }

    public addFilter(document: DocumentType, ...filter: FilterValue<Metadata<true>, true>[]) {
        this.documents[document].push(...filter)
    }

    public resetFilter(document: DocumentType) {
        this.documents[document] = []
    }

    public removeFilter(document: DocumentType, index: number) {
        this.documents[document].splice(index, 1)
    }

    public getDocument(document: DocumentType) {
        return this.documents[document]
    }

    public getAllDocuments() {
        return this.documents
    }
}