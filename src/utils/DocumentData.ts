import { graphql } from "@/model/generated";
import { useMutation } from "./Apollo";

export const updateDocumentDataMutation = useMutation(
  graphql(`
    mutation updateDocumentData(
      $documentId: DocumentId!
      $documentData: DocumentUpdateInput!
    ) {
      updateDocumentData(documentId: $documentId, data: $documentData) {
        __typename
        ... on Document {
          id
          type
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
)