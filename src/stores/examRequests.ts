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
  updateDocumentDataMutation as getUpdateDocumentDataMutation,
  updateDocumentFileMutation as getUpdateDocumentFileMutation,
} from "@/utils/DocumentData";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import { defineStore } from "pinia";
import { ref, watch } from "vue";
import { useToasts } from "./toasts";
import type { UseMutationReturn } from "@vue/apollo-composable";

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

const updateDocumentDataMutation = getUpdateDocumentDataMutation();
const updateDocumentFileMutation = getUpdateDocumentFileMutation();

export const initialFilter = ref<ExamRequestFilter[]>([]);
export const initialAmount = ref(10);

export const useExamRequests = defineStore('examRequests', () => {
   // --------------- query setup --------------------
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

  // ------------ state -----------------
  const data = ref<ExamRequestPart[]>([]);
  const cursor = ref<unknown>(null);
  const total = ref<number>(0);

  const state = {
    data,
    cursor,
    total,
    isQuerying: query.loading,
    isCreating: createMutation.loading,
    isUpdating: updateDocumentDataMutation.loading,
    isUploading: updateDocumentFileMutation.loading
  };

  // --------------- mutation setup --------------------
  // Create mutation
  const createExamRequest = ref<typeof createMutation extends UseMutationReturn<infer _T, infer V> ? V : never>();
  watch(createExamRequest, async () => {
    if (createExamRequest.value !== undefined) {
      await debug(TAG, `Attempting to create exam request`, createExamRequest.value);
      await createMutation.mutate(createExamRequest.value);
      createExamRequest.value = undefined;
    }
  });
  useMutationResult(createMutation, (result) => {
    const resultData = result.createExamRequest;
    const { state, data: documentData } = createExamRequest.value!;

    if (resultData.__typename === "ExamRequest") {
      data.value = [...data.value, resultData];
      debug(TAG,`Successfully created exam request`,  { state, data: documentData})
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

  // updateDocument mutation
  const updateDocumentData = ref<typeof updateDocumentDataMutation extends UseMutationReturn<infer _T, infer V> ? V : never>();
  watch(updateDocumentData, async () => {
    if (updateDocumentData.value !== undefined) {
      await debug(TAG, `Attempting to create exam request`, updateDocumentData.value);
      await updateDocumentDataMutation.mutate(updateDocumentData.value);
      updateDocumentData.value = undefined;
    }
  });
  useMutationResult(updateDocumentDataMutation, (result) => {
    const resultData = result.updateDocumentData;
    const { documentId, documentData } = updateDocumentData.value!;

    if (
      resultData.__typename === "WrittenExam" ||
      resultData.__typename === "OralExam"
    ) {
      const index = data.value.findIndex(
        (s) => s.document.id === resultData.id,
      );
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = {
          ...data.value[index],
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
            { ...data.value[index].document },
          ),
        };
      }

      debug(TAG,`Successfully updated document ${documentId} of exam request ${data.value[index].id}`, { data, documentData })
      useToasts().success(
        $t("examAdministration.requestUpdatedToastMessage"),
      );
    } else {
     error(TAG,`Update document ${documentId} of exam request failed`, { documentData, resultData })
      useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
    }
  });

  // upload mutation
  type UploadFileParameters = typeof updateDocumentFileMutation extends UseMutationReturn<infer _T, infer V> ? V : never;
  const uploadDocumentFile = ref<UploadFileParameters & { request: ExamRequestPart }>();
  watch(uploadDocumentFile, async () => {
    if (uploadDocumentFile.value !== undefined) {
      await debug(TAG, `Attempting to create exam request`, uploadDocumentFile.value);
      await updateDocumentFileMutation.mutate(uploadDocumentFile.value);
      uploadDocumentFile.value = undefined;
    }
  });
  useMutationResult(updateDocumentFileMutation, (result) => {
    const resultData = result.updateDocumentFile;
    const { documentId, request } = uploadDocumentFile.value!;

    if (
      resultData.__typename === "WrittenExam" ||
      resultData.__typename === "OralExam"
    ) {
      const index = data.value.findIndex((s) => s.id === resultData.id);
      if (index === -1) {
        refetch();
      } else {
        data.value[index].document.file = resultData.file;
        data.value[index].document.originalFile = resultData.originalFile;
      }

      debug(TAG,`Successfully uploaded document for exam request ${data.value[index].id}`)
      useToasts().success(
        $t("examAdministration.requestUploadedDocumentToastMessage"),
      );
    } else {
     error(TAG,`Could not upload document ${documentId} for exam request ${request.id}`, { resultData })
      useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
    }
  });

  // ------- actions -----------
  function refetch(options?: {
    filters?: ExamRequestFilter[];
    next?: boolean;
    count?: number;
  }) {
    cursor.value = options?.next ? cursor.value : null;
    query.refetch({
      filters: options?.filters ?? [],
      cursor: cursor.value,
      count: options?.count ?? 10,
    });
  }

  async function create(state: RequestState, data: DocumentInput) {
    createExamRequest.value = { state, data };
    return createMutation.loading;
  }

  async function updateDocument(documentId: string, documentData: DocumentUpdateInput) {
    updateDocumentData.value = { documentId , documentData };
    return updateDocumentDataMutation.loading;
  }

  async function uploadDocument(request: ExamRequestPart, file?: File | null) {
    uploadDocumentFile.value = { documentId: request.document.id, file, request }
    return updateDocumentFileMutation.loading
  }

  const actions = {
    refetch,
    create,
    updateDocument,
    uploadDocument
  };

  return { ...state, ...actions }
})