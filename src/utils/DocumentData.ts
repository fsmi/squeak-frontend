import { graphql } from "@/model/generated";
import { useMutation } from "./Apollo";

export const updateDocumentDataMutation = () =>
  useMutation(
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
  );

export const updateDocumentFileMutation = () =>
  useMutation(
    graphql(`
      mutation updateDocumentFile($documentId: DocumentId!, $file: Upload) {
        updateDocumentFile(documentId: $documentId, file: $file) {
          __typename
          ... on Document {
            id
            originalFile
            file
          }
          ... on InvalidIdError {
            errorCode
            msg
          }
          ... on FileTooLargeError {
            errorCode
            msg
          }
          ... on GeneralError {
            errorCode
            msg
          }
          ... on Error {
            errorCode
            msg
          }
        }
      }
    `),
  );
