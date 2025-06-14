import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import type {
  DocumentInput,
  DocumentUpdateInput,
  ExamRequest,
  ExamRequestFilter,
  RequestState,
} from "@/model/generated/graphql";
import { useMutation, useQueryV } from "@/utils/Apollo";
import type { DeepPick } from "@/utils/DeepPick";
import {
  updateDocumentDataMutation,
  updateDocumentFileMutation,
} from "@/utils/DocumentData";
import { useCatchError, useCatchErrorResult, useQueryResult } from "@/utils/ResultWrapper";
import { defineStore } from "pinia";
import { ref } from "vue";
import { useToasts } from "./toasts";

const TAG = "ExamRequestsStore";

export type ExamRequestPart = DeepPick<
  ExamRequest,
  | "created"
  | "state"
  | "id"
  | "document.__typename"
  | "document.id"
  | "document.semester"
  | "document.downloadable"
  | "document.date"
  | "document.type"
  | "document.faculty.id"
  | "document.faculty.displayName"
  | "document.lectures.id"
  | "document.lectures.displayName"
  | "document.examiners.id"
  | "document.examiners.displayName"
  | "document.file"
  | "document.originalFile"
  | "document.public"
  | "document.publicComment"
  | "document.internalComment"
  | "document.solution"
>;

const queryRequests = graphql(`
  query getExamRequests(
    $filters: [ExamRequestFilter!]!
    $cursor: Cursor
    $count: Int
  ) {
    examRequests(filters: $filters, cursor: $cursor, count: $count) {
      cursor
      totalAvailable
      results {
        id
        state
        created
        document {
          id
          semester
          downloadable
          date
          type
          faculty {
            id
            displayName
          }
          lectures {
            id
            displayName
          }
          examiners {
            id
            displayName
          }
          file
          originalFile
          public
          publicComment
          internalComment
          ... on WrittenExam {
            solution
          }
        }
      }
    }
  }
`);

const createMutation = useMutation(
  graphql(`
    mutation createExamRequest($state: RequestState!, $data: DocumentInput!) {
      createExamRequest(state: $state, data: $data, file: null) {
        __typename
        ... on ExamRequest {
          id
          state
          created
          document {
            id
            semester
            downloadable
            date
            type
            faculty {
              id
              displayName
            }
            lectures {
              id
              displayName
            }
            examiners {
              id
              displayName
            }
            file
            originalFile
            public
            publicComment
            internalComment
          }
        }
        ... on InvalidIdError {
          errorCode
        }
        ... on FileTooLargeError {
          errorCode
          msg
          maximumFileSize
        }
        ... on MetadataError {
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

const updateStateMutation = useMutation(
  graphql(`
    mutation updateExamRequestState(
      $requestId: RequestId!
      $state: RequestState!
    ) {
      updateExamRequestState(requestId: $requestId, state: $state) {
        __typename
        ... on ExamRequest {
          id
          state
          created
          document {
            id
            semester
            downloadable
            date
            type
            faculty {
              id
              displayName
            }
            lectures {
              id
              displayName
            }
            examiners {
              id
              displayName
            }
            file
            originalFile
            public
            publicComment
            internalComment
          }
        }
        ... on InvalidIdError {
          errorCode
        }
        ... on FileTooLargeError {
          errorCode
          msg
          maximumFileSize
        }
        ... on MetadataError {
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

export const initialFilter = ref<ExamRequestFilter[]>([]);
export const initialAmount = ref(10);

export const useExamRequests = defineStore({
  id: "examRequests",
  state: () => {
    const data = ref<ExamRequestPart[]>([]);
    const cursor = ref<unknown>(null);
    const total = ref<number>(0);
    const query = useQueryV(queryRequests, {
      filters: initialFilter.value,
      count: initialAmount.value,
    });
    useQueryResult(query, (result) => {
      debug(TAG,'Sucessfully fetched exam requests', { available: result.examRequests.totalAvailable})
      data.value = [...result.examRequests.results];
      cursor.value = result.examRequests.cursor;
      total.value = result.examRequests.totalAvailable;
    })
    query.start();
    return {
      query,
      data,
      cursor,
    };
  },
  actions: {
    async create(state: RequestState, data: DocumentInput) {
      const result = await createMutation.mutate({ state, data });
      return useCatchErrorResult(result, (data) => {
        const resultData = data.createExamRequest;

        if (resultData.__typename === "ExamRequest") {
          this.data = [...this.data, resultData];
          debug(TAG,`Successfully created exam request`,  { state, data })
          useToasts().success(
            $t("examAdministration.requestCreatedToastMessage"),
          );
          return Promise.resolve(resultData);
        } else {
         error(TAG,`Exam Request could not be created`, { data, resultData })
          useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
          return Promise.reject();
        }
      });
    },
    async updateState(requestId: ExamRequest["id"], state: RequestState) {
      const result = await updateStateMutation.mutate({ requestId, state });
      useCatchError(result, (data) => {
        const resultData = data.updateExamRequestState;

        if (resultData.__typename === "ExamRequest") {
          const index = this.data.findIndex((s) => s.id === resultData.id);
          if (index === -1) {
            this.refetch();
          } else {
            this.data[index] = { ...this.data[index], state };
          }

          debug(TAG,`Successfully updated exam request ${requestId}`, { state, data })
          useToasts().success(
            $t("examAdministration.requestUpdatedToastMessage"),
          );
        } else {
         error(TAG,`Exam Request could not be updated`, { data, resultData })
          useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
        }
      });
    },
    async updateDocument(
      documentId: string,
      documentData: DocumentUpdateInput,
    ) {
      const result = await updateDocumentDataMutation.mutate({
        documentId,
        documentData,
      });
      useCatchError(result, (data) => {
        const resultData = data.updateDocumentData;

        if (
          resultData.__typename === "WrittenExam" ||
          resultData.__typename === "OralExam"
        ) {
          const index = this.data.findIndex(
            (s) => s.document.id === resultData.id,
          );
          if (index === -1) {
            this.refetch();
          } else {
            this.data[index] = {
              ...this.data[index],
              document: Object.entries(documentData).reduce(
                (acc, [k, v]) => {
                  if (!!k && !!v) {
                    return {
                      ...acc,
                      [k]: v,
                    };
                  } else {
                    return acc;
                  }
                },
                { ...this.data[index].document },
              ),
            };
          }

          debug(TAG,`Successfully updated document ${documentId} of exam request ${this.data[index].id}`, { data, documentData })
          useToasts().success(
            $t("examAdministration.requestUpdatedToastMessage"),
          );
        } else {
         error(TAG,`Update document ${documentId} of exam request failed`, { documentData, resultData })
          useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
        }
      });
    },
    async uploadDocument(request: ExamRequestPart, file?: File | null) {
      const result = await updateDocumentFileMutation.mutate({
        documentId: request.document.id,
        file,
      });
      useCatchError(result, (data) => {
        const resultData = data.updateDocumentFile;

        if (
          resultData.__typename === "WrittenExam" ||
          resultData.__typename === "OralExam"
        ) {
          const index = this.data.findIndex((s) => s.id === resultData.id);
          if (index === -1) {
            this.refetch();
          } else {
            this.data[index].document.file = resultData.file;
            this.data[index].document.originalFile = resultData.originalFile;
          }

          debug(TAG,`Successfully uploaded document for exam request ${request.id}`, data )
          useToasts().success(
            $t("examAdministration.requestUploadedDocumentToastMessage"),
          );
        } else {
         error(TAG,`Could not upload document for exam request`, { request, file, resultData })
          useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
        }
      });
    },
    refetch(options?: {
      filters?: ExamRequestFilter[];
      next?: boolean;
      count?: number;
    }) {
      this.cursor = options?.next ? this.cursor : null;
      this.query.refetch({
        filters: options?.filters ?? [],
        cursor: this.cursor,
        count: options?.count ?? 10,
      });
    },
  },
  getters: {
    isQuerying: ({ query }) => query.loading,
  },
});
