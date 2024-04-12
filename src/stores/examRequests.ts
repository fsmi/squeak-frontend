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
import { useCatchError } from "@/utils/ResultWrapper";
import { defineStore } from "pinia";
import { ref } from "vue";
import { useToasts } from "./toasts";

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
    query.onResult((result) => {
      if (result.data) {
        data.value = [...result.data.examRequests.results];
        cursor.value = result.data.examRequests.cursor;
        total.value = result.data.examRequests.totalAvailable;
      }
    });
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
      const res = ref<Promise<ExamRequestPart>>();
      useCatchError(result, (data) => {
        const resultData = data.createExamRequest;

        if (resultData.__typename === "ExamRequest") {
          this.data = [...this.data, resultData];
          useToasts().success(
            $t("examAdministration.requestCreatedToastMessage"),
          );
          res.value = Promise.resolve(resultData);
        } else {
          useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
          res.value = Promise.reject();
        }
      });
      return res.value;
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
            this.data[index].state = state;
          }

          useToasts().success(
            $t("examAdministration.requestUpdatedToastMessage"),
          );
        } else {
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

          useToasts().success(
            $t("examAdministration.requestUpdatedToastMessage"),
          );
        } else {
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

          useToasts().success(
            $t("examAdministration.requestUploadedDocumentToastMessage"),
          );
        } else {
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
