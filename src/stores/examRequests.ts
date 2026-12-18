import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  type DocumentInput,
  type DocumentUpdateInput,
  type ExamRequest,
  type ExamRequestFilter,
  type RequestState,
} from "@/model/generated/graphql";
import {
  useMutation,
  useQueryV,
  type GraphqlResponseType,
  type GraphqlVariables,
} from "@/utils/Apollo";
import {
  updateDocumentDataMutation as getUpdateDocumentDataMutation,
  updateDocumentFileMutation as getUpdateDocumentFileMutation,
} from "@/utils/DocumentData";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import type { TypedDocumentNode } from "@apollo/client";
import type {
  UseMutationReturn,
  UseQueryReturn,
} from "@vue/apollo-composable/compat";
import { defineStore } from "pinia";
import { ref, watch } from "vue";
import { useAuth } from "./auth";
import { useToasts } from "./toasts";

const TAG = "ExamRequestsStore";

export type ExamRequestPart = (typeof queryRequests extends TypedDocumentNode<
  infer T,
  infer _V
>
  ? T
  : never)["examRequests"]["results"][0];

const queryRequests = graphql(`
  query getExamRequests(
    $filters: [ExamRequestFilter!]!
    $cursor: Cursor
    $count: Int
    $canAssignUsers: Boolean!
    $hasInternalDataPermission: Boolean!
  ) {
    examRequests(filters: $filters, cursor: $cursor, count: $count) {
      cursor
      totalAvailable
      results {
        assignedUser @include(if: $canAssignUsers) {
          identifier
          displayName
        }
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
          rating
          languages
          internalComment @include(if: $hasInternalDataPermission)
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
    mutation createExamRequest(
      $state: RequestState!
      $data: DocumentInput!
      $hasInternalDataPermission: Boolean!
    ) {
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
            rating
            languages
            internalComment @include(if: $hasInternalDataPermission)
            ... on WrittenExam {
              solution
            }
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
      $hasInternalDataPermission: Boolean!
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
            rating
            languages
            internalComment @include(if: $hasInternalDataPermission)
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

const assignUserMutation = useMutation(
  graphql(`
    mutation assignUser(
      $requestId: RequestId!
      $username: String
      $hasAccessUserData: Boolean!
    ) {
      assignUserToExamRequest(requestId: $requestId, identifier: $username) {
        __typename
        ... on ExamRequest {
          assignedUser @include(if: $hasAccessUserData) {
            identifier
            displayName
          }
        }
        ... on InvalidIdError {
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

export type ExamRequestQueryResult = GraphqlResponseType<
  UseQueryReturn<typeof queryRequests, GraphqlVariables<typeof queryRequests>>
>;

const $auth = useAuth();
export const useExamRequests = defineStore("examRequests", () => {
  // --------------- query setup --------------------
  const query = useQueryV(queryRequests, {
    filters: initialFilter.value,
    cursor: undefined as unknown,
    count: initialAmount.value,
    canAssignUsers: $auth[Permission.AssignUsers],
    hasInternalDataPermission: $auth[Permission.AccessInternalDocumentData],
  });
  const onFetchListener = ref<(result: ExamRequestQueryResult) => void>(
    () => {},
  );
  const onRequestUpdated = ref<(index: number) => void>(() => {});
  const onRequestCreated = ref<(req: ExamRequestPart) => void>(() => {});

  useQueryResult(
    query,
    (result) => {
      debug(TAG, "Sucessfully fetched exam requests", {
        available: result.examRequests.totalAvailable,
      });
      onFetchListener.value(result);
      data.value = [...result.examRequests.results];
      cursor.value = result.examRequests.cursor;
      total.value = result.examRequests.totalAvailable;
    },
    false,
  );
  if ($auth.hasPermission(Permission.QueryRequests)) {
    info(TAG, "initial query for exam requests as permission granted");
    query.start();
  }

  // ------------ state -----------------
  const data = ref<ExamRequestPart[]>([]);
  const cursor = ref<unknown>(null);
  const total = ref<number>(0);

  const state = {
    data,
    cursor,
    total,
    onFetchListener,
    isQuerying: query.loading,
    isCreating: createMutation.loading,
    isUpdating: updateDocumentDataMutation.loading,
    isUploading: updateDocumentFileMutation.loading,
  };

  // --------------- mutation setup --------------------
  // Create mutation
  const createExamRequest = ref<
    (typeof createMutation extends UseMutationReturn<infer _T, infer V>
      ? V
      : never) & {
      onResult: (request: ExamRequestPart) => void;
      onError: () => void;
    }
  >();
  watch(createExamRequest, async () => {
    if (createExamRequest.value !== undefined) {
      await debug(
        TAG,
        `Attempting to create exam request`,
        createExamRequest.value,
      );
      await createMutation.mutate(createExamRequest.value);
      createExamRequest.value = undefined;
    }
  });
  useMutationResult(createMutation, (result) => {
    const resultData = result.createExamRequest;
    const {
      state,
      data: documentData,
      onResult,
      onError,
    } = createExamRequest.value!;

    if (resultData.__typename === "ExamRequest") {
      data.value = [...data.value, resultData];
      debug(TAG, `Successfully created exam request`, {
        state,
        data: documentData,
      });
      onResult(resultData);
      useToasts().success($t("examAdministration.requestCreatedToastMessage"));
      onRequestCreated.value(resultData);
      return Promise.resolve(resultData);
    } else {
      onError();
      error(TAG, `Exam Request could not be created`, { data, resultData });
      useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
      return Promise.reject();
    }
  });

  // updateDocument mutation
  const updateDocumentData =
    ref<
      typeof updateDocumentDataMutation extends UseMutationReturn<
        infer _T,
        infer V
      >
        ? V
        : never
    >();
  watch(updateDocumentData, async () => {
    if (updateDocumentData.value !== undefined) {
      await debug(
        TAG,
        `Attempting to create exam request`,
        updateDocumentData.value,
      );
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

        debug(
          TAG,
          `Successfully refetched documents.`,
          { data, documentData },
        );
      } else {
        data.value[index] = {
          ...data.value[index],
          document: Object.entries(documentData).reduce(
            (acc, [k, v]) => {
              if (!!k && !!v) {
                return {
                  ...acc,
                  [k]:
                    typeof v === "object" && "value" in v
                      ? v.value
                      : v,
                };
              } else {
                return acc;
              }
            },
            { ...data.value[index].document },
          ),
        };
        onRequestUpdated.value(index);

        debug(
          TAG,
          `Successfully updated document ${documentId} of exam request ${data.value[index].id}`,
          { data, documentData },
        );
      }
      useToasts().success($t("examAdministration.requestUpdatedToastMessage"));
    } else {
      error(TAG, `Update document ${documentId} of exam request failed`, {
        documentData,
        resultData,
      });
      useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
    }
  });

  // upload mutation
  type UploadFileParameters =
    typeof updateDocumentFileMutation extends UseMutationReturn<
      infer _T,
      infer V
    >
      ? V
      : never;
  const uploadDocumentFile = ref<
    UploadFileParameters & { request: ExamRequestPart }
  >();
  watch(uploadDocumentFile, async () => {
    if (uploadDocumentFile.value !== undefined) {
      await debug(
        TAG,
        `Attempting to create exam request`,
        uploadDocumentFile.value,
      );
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
      const index = data.value.findIndex((s) => s.id === request.id);
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = {
          ...data.value[index],
          document: {
            ...data.value[index].document,
            file: resultData.file,
            originalFile: resultData.originalFile,
          },
        };
        onRequestUpdated.value(index);
      }

      debug(
        TAG,
        `Successfully uploaded document for exam request ${data.value[index].id}`,
      );
      useToasts().success(
        $t("examAdministration.requestUploadedDocumentToastMessage"),
      );
    } else {
      error(
        TAG,
        `Could not upload document ${documentId} for exam request ${request.id}`,
        { resultData },
      );
      useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
    }
  });

  // update state mutation
  const updateState =
    ref<
      typeof updateStateMutation extends UseMutationReturn<infer _T, infer V>
        ? V
        : never
    >();
  watch(updateState, async () => {
    if (updateState.value !== undefined) {
      await debug(TAG, `Attempting to create exam request`, updateState.value);
      await updateStateMutation.mutate(updateState.value);
      updateState.value = undefined;
    }
  });
  useMutationResult(updateStateMutation, (result) => {
    const resultData = result.updateExamRequestState;
    const { requestId, state } = updateState.value!;
    if (resultData.__typename === "ExamRequest") {
      const index = data.value.findIndex((s) => s.id === resultData.id);
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = { ...data.value[index], state };
        onRequestUpdated.value(index);
      }

      debug(TAG, `Successfully updated state of exam request ${requestId}`, {
        state,
      });
      useToasts().success($t("examAdministration.requestUpdatedToastMessage"));
    } else {
      error(TAG, `Failed to update state of exam request ${requestId}`, {
        resultData,
      });
      useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
    }
  });

  // assign user mutation
  const assignUserData =
    ref<
      typeof assignUserMutation extends UseMutationReturn<infer _T, infer V>
        ? V
        : never
    >();
  watch(assignUserData, async () => {
    if (assignUserData.value !== undefined) {
      await debug(
        TAG,
        `Attempting to assign user to exam request`,
        assignUserData.value,
      );
      await assignUserMutation.mutate(assignUserData.value);
      assignUserData.value = undefined;
    }
  });
  useMutationResult(assignUserMutation, (result) => {
    const resultData = result.assignUserToExamRequest;
    const { requestId, username } = assignUserData.value!;
    if (resultData.__typename === "ExamRequest") {
      const index = data.value.findIndex((s) => s.id === requestId);
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = {
          ...data.value[index],
          assignedUser: resultData.assignedUser,
        };
        onRequestUpdated.value(index);
      }

      debug(
        TAG,
        `Successfully assigned user ${username} to exam request ${requestId}`,
        {
          state,
        },
      );
      useToasts().success($t("examAdministration.requestUpdatedToastMessage"));
    } else {
      error(
        TAG,
        `Failed to assign user ${username} to  exam request ${requestId}`,
        {
          resultData,
        },
      );
      useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
    }
  });

  // ------- actions -----------
  function refetch(options?: {
    filters?: ExamRequestFilter[];
    next?: boolean;
    count?: number;
  }) {
    if (!$auth.hasPermission(Permission.QueryRequests)) {
      error(TAG, "attempted to refetch exam requests without permission").then(
        () => debug(TAG, "refetch parameters", options),
      );
      return null;
    }
    cursor.value = options?.next ? cursor.value : null;
    query.refetch({
      filters: options?.filters ?? [],
      cursor: cursor.value,
      count: options?.count ?? 10,
      canAssignUsers: $auth[Permission.AssignUsers],
      hasInternalDataPermission: $auth[Permission.AccessInternalDocumentData],
    });
  }

  async function create(state: RequestState, data: DocumentInput) {
    const result = new Promise<ExamRequestPart | undefined>(
      (resolve, reject) => {
        if (!$auth.hasPermission(Permission.CreateExamRequests)) {
          error(TAG, "tried to create exam request without permission");
          return reject();
        }
        if (
          "internalComment" in data &&
          !$auth.hasPermission(Permission.AccessInternalDocumentData)
        ) {
          if (data.internalComment == null) {
            delete data.internalComment;
          } else {
            error(
              TAG,
              "attempted to create exam request with internal comment without permission",
            ).then(() => debug(TAG, "create parameters", { data }));
            reject(undefined);
            return undefined;
          }
        }
        createExamRequest.value = {
          state,
          data,
          hasInternalDataPermission:
            $auth[Permission.AccessInternalDocumentData],
          onResult(request) {
            resolve(request);
          },
          onError() {
            reject(undefined);
          },
        };
        return undefined;
      },
    );

    return { loading: createMutation.loading, result: result };
  }

  async function updateDocument(
    documentId: string,
    documentData: DocumentUpdateInput,
  ) {
    if (
      "internalComment" in documentData &&
      !$auth.hasPermission(Permission.AccessInternalDocumentData)
    ) {
      if (documentData.internalComment == null) {
        delete documentData.internalComment;
      } else {
        error(
          TAG,
          "attempted to update internal comment of exam request without permission",
        ).then(() =>
          debug(TAG, "update parameters", { documentId, documentData }),
        );
        return ref(false);
      }
    }
    updateDocumentData.value = { documentId, documentData };
    return updateDocumentDataMutation.loading;
  }

  async function uploadDocument(request: ExamRequestPart, file?: File | null) {
    uploadDocumentFile.value = {
      documentId: request.document.id,
      file,
      request,
    };
    return updateDocumentFileMutation.loading;
  }

  async function _updateState(
    id: ExamRequest["id"],
    state: ExamRequest["state"],
  ) {
    if (!$auth.hasPermission(Permission.UpdateExamRequests)) {
      error(
        TAG,
        `Could not update exam request state as permission is missing`,
      );
      useToasts().error(
        $t("_permissionMissing", { permission: Permission.UpdateExamRequests }),
      );
      return ref(false);
    }
    updateState.value = {
      requestId: id,
      state,
      hasInternalDataPermission: $auth[Permission.AccessInternalDocumentData],
    };
    return updateStateMutation.loading;
  }

  async function assignUser(
    id: ExamRequest["id"],
    username:
      | NonNullable<ExamRequest["assignedUser"]>["identifier"]
      | undefined,
  ) {
    if (!$auth.hasPermission(Permission.AssignUsers)) {
      error(TAG, `Could not assign user as permission is missing`);
      useToasts().error(
        $t("_permissionMissing", { permission: Permission.AssignUsers }),
      );
      return ref(false);
    }
    assignUserData.value = {
      requestId: id,
      username: username,
      hasAccessUserData: $auth[Permission.AccessUserData],
    };
    return assignUserMutation.loading;
  }

  const actions = {
    refetch,
    create,
    updateDocument,
    uploadDocument,
    updateState: _updateState,
    assignUser,
    onRequestUpdated,
    onRequestCreated,
  };

  return { ...state, ...actions };
});
