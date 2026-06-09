import { $t } from "@/i18n";
import { graphql } from "@/model/generated";
import {
  Permission,
  type DocumentUpdateInput,
  type DocumentUpload,
  type UploadFilter,
  type UploadStateInput,
} from "@/model/generated/graphql";
import {
  useMutation,
  useQueryV,
  type GraphqlResponseType,
  type GraphqlVariables,
} from "@/utils/Apollo";
import type { DeepPick } from "@/utils/DeepPick";
import {
  updateDocumentDataMutation as getUpdateDocumentDataMutation,
  updateDocumentFileMutation as getUpdateDocumentFileMutation,
} from "@/utils/DocumentData";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import type { TypedDocumentNode } from "@apollo/client";
import type { UseMutationReturn, UseQueryReturn } from "@vue/apollo-composable";
import { defineStore } from "pinia";
import { computed, ref, watch } from "vue";
import { useAuth } from "./auth";
import { useToasts } from "./toasts";

const TAG = "UploadStore";

export type UploadAdministrationOverviewData =
  (typeof queryUploadOverview extends TypedDocumentNode<infer T, infer _V>
    ? T
    : never)["uploads"]["results"][0];
const queryUploadOverview = graphql(`
  query fetchProtocolDataForAdministration(
    $filters: [UploadFilter!]!
    $count: Int!
    $cursor: Cursor
    $hasAccessUserData: Boolean!
  ) {
    uploads(count: $count, cursor: $cursor, filters: $filters) {
      totalAvailable
      cursor
      results {
        id
        created
        state
        tag
        depositAvailable
        assignedUser @include(if: $hasAccessUserData) {
          username
          displayName
        }
        document {
          type
          file
          downloadable
          semester
          rating
          language
          lectures {
            displayName
            validated
          }
          examiners {
            displayName
            validated
          }
        }
      }
    }
  }
`);

type UploadAdministrationData =
  (typeof queryCompleteData extends TypedDocumentNode<infer T, infer _V>
    ? T
    : never)["uploadsById"][0];
export type UploadAdministrationDetailData =
  UploadAdministrationData extends infer T
    ? T extends null
      ? never
      : T
    : never;
const queryCompleteData = graphql(`
  query getUploadDetail(
    $uploadId: UploadId!
    $hasInternalDataPermission: Boolean!
    $hasAccessUserData: Boolean!
  ) {
    uploadsById(ids: [$uploadId]) {
      tag
      id
      state
      created
      depositAvailable
      rewardAvailable
      assignedUser @include(if: $hasAccessUserData) {
        username
        displayName
      }
      deposit {
        id
      }
      document {
        id
        date
        numPages
        type
        public
        publicComment
        rating
        internalComment @include(if: $hasInternalDataPermission)
        semester
        file
        originalFile
        language
        downloadable
        examiners {
          displayName
          id
        }
        lectures {
          displayName
          id
        }
      }
    }
  }
`);

const updateStateMutation = useMutation(
  graphql(`
    mutation updateUploadState(
      $uploadId: UploadId!
      $state: UploadStateInput!
    ) {
      updateUploadState(uploadId: $uploadId, uploadInput: $state) {
        __typename
        ... on DocumentUpload {
          id
          state
        }
        ... on InvalidIdError {
          errorCode
          msg
        }
        ... on GeneralError {
          errorCode
          msg
        }
      }
    }
  `),
);

const assignUserMutation = useMutation(
  graphql(`
    mutation assignUserToUpload(
      $uploadId: UploadId!
      $username: String
      $hasAccessUserData: Boolean!
    ) {
      assignUserToUpload(uploadId: $uploadId, username: $username) {
        __typename
        ... on DocumentUpload {
          assignedUser @include(if: $hasAccessUserData) {
            username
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

export const initialFilter = ref<UploadFilter[]>([]);
export const initialAmount = ref(10);

export type UploadDataState =
  | {
      state: "detail";
      data: UploadAdministrationDetailData;
    }
  | {
      state: "overview";
      data: UploadAdministrationOverviewData;
    };

const $auth = useAuth();

export type UploadQueryResult = GraphqlResponseType<
  UseQueryReturn<
    typeof queryUploadOverview,
    GraphqlVariables<typeof queryUploadOverview>
  >
>;

export const useUploads = defineStore("uploads", () => {
  // --------------- query setup --------------------
  const query = useQueryV(queryUploadOverview, {
    filters: initialFilter.value,
    cursor: undefined as unknown,
    count: initialAmount.value,
    hasAccessUserData: $auth[Permission.AssignUsers],
  });
  const onFetchListener = ref<(result: UploadQueryResult) => void>(() => {});

  useQueryResult(
    query,
    (result) => {
      debug(TAG, "Sucessfully fetched exam requests", {
        available: result.uploads.totalAvailable,
      });
      console.log("fetched data", result.uploads);
      onFetchListener.value(result);
      data.value = [
        ...result.uploads.results.map(
          (d) => ({ state: "overview", data: d }) as UploadDataState,
        ),
      ];
      cursor.value = result.uploads.cursor;
      total.value = result.uploads.totalAvailable;
    },
    false,
  );
  query.start();

  // ------------ state -----------------
  const data = ref<UploadDataState[]>([]);
  const cursor = ref<unknown>(null);
  const total = ref<number>(0);

  const state = {
    data,
    cursor,
    total,
    onFetchListener,
    isQuerying: query.loading,
    isUpdating: updateDocumentDataMutation.loading,
    isUploading: updateDocumentFileMutation.loading,
  };

  // --------------- mutation setup --------------------
  // updateDocument mutation
  const updateDocumentData =
    ref<GraphqlVariables<typeof updateDocumentDataMutation>>();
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
        (s) => s.state === "detail" && s.data.document.id === resultData.id,
      );

      // This should not happen as an update can only be made if the data was loaded first
      // But keep this in case of any future desyncs or alternative UX.
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = {
          state: "detail",
          data: {
            ...data.value[index].data,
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
              { ...data.value[index].data.document },
            ),
          } as UploadAdministrationDetailData,
        };
      }

      debug(
        TAG,
        `Successfully updated document ${documentId} of exam request ${data.value[index].data.id}`,
        { data, documentData },
      );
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
  type UploadFileParameters = GraphqlVariables<
    typeof updateDocumentFileMutation
  >;
  const uploadDocumentFile = ref<
    UploadFileParameters & { upload: UploadDataState }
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
    const { documentId, upload } = uploadDocumentFile.value!;

    if (
      resultData.__typename === "WrittenExam" ||
      resultData.__typename === "OralExam"
    ) {
      const index = data.value.findIndex(
        (s) => s.state === "detail" && s.data.id === resultData.id,
      );
      // This should not happen as an update can only be made if the data was loaded first
      // But keep this in case of any future desyncs or alternative UX.
      if (index === -1) {
        refetch();
      } else {
        data.value[index].data.document.file = resultData.file;
      }

      debug(
        TAG,
        `Successfully uploaded document for exam request ${data.value[index].data.id}`,
      );
      useToasts().success(
        $t("examAdministration.requestUploadedDocumentToastMessage"),
      );
    } else {
      error(
        TAG,
        `Could not upload document ${documentId} for exam request ${upload.data.id}`,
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
      await debug(
        TAG,
        `Attempting to update state of upload`,
        updateState.value,
      );
      await updateStateMutation.mutate(updateState.value);
      updateState.value = undefined;
    }
  });
  useMutationResult(updateStateMutation, (result) => {
    const resultData = result.updateUploadState;
    const { uploadId, state } = updateState.value!;
    if (resultData.__typename === "DocumentUpload") {
      const index = data.value.findIndex((s) => s.data.id === resultData.id);
      console.log("update state", resultData, index, data.value[index]);
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = {
          state: data.value[index].state,
          data: {
            ...data.value[index].data,
            state: resultData.state,
          },
        } as UploadDataState;
      }

      debug(TAG, `Successfully updated state of upload ${uploadId}`, {
        state,
      });
      useToasts().success($t("examAdministration.requestUpdatedToastMessage"));
    } else {
      error(TAG, `Failed to update state of upload ${uploadId}`, {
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
    const resultData = result.assignUserToUpload;
    const { uploadId, username } = assignUserData.value!;
    if (resultData.__typename === "DocumentUpload") {
      const index = data.value.findIndex((s) => s.data.id === uploadId);
      if (index === -1) {
        refetch();
      } else {
        data.value[index] = {
          state: data.value[index].state,
          data: {
            ...data.value[index].data,
            assignedUser: resultData.assignedUser,
          },
        } as UploadDataState;
      }

      debug(
        TAG,
        `Successfully assigned user ${username} to upload ${uploadId}`,
        {
          state,
        },
      );
      useToasts().success($t("examAdministration.requestUpdatedToastMessage"));
    } else {
      error(TAG, `Failed to assign user ${username} to upload ${uploadId}`, {
        resultData,
      });
      useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
    }
  });

  // ------- actions -----------
  function refetch(options?: {
    filters?: UploadFilter[];
    next?: boolean;
    count?: number;
  }) {
    cursor.value = options?.next ? cursor.value : null;
    query.refetch({
      filters: options?.filters ?? [],
      cursor: cursor.value,
      count: options?.count ?? 10,
      hasAccessUserData: $auth[Permission.AssignUsers],
    });
  }

  async function updateDocument(
    documentId: string,
    documentData: DocumentUpdateInput,
  ) {
    updateDocumentData.value = { documentId, documentData };
    return updateDocumentDataMutation.loading;
  }

  async function uploadDocument<U extends DeepPick<DocumentUpload, "id">>(
    upload: U,
    file?: File | null,
  ) {
    const uploadData = data.value.find(({ data }) => data.id === upload.id);
    if (uploadData === undefined || uploadData.state !== "detail") {
      error(
        TAG,
        `Failed to upload document for upload ${upload.id}. Either upload not found or data incomplete.`,
        {
          upload,
          uploadData,
        },
      );
      useToasts().error(
        `Failed to upload document for upload ${upload.id}. Use the upload administration and try again.`,
      );
      return updateDocumentFileMutation.loading;
    }
    uploadDocumentFile.value = {
      documentId: uploadData.data.document.id,
      file,
      upload: uploadData,
    };
    return updateDocumentFileMutation.loading;
  }

  async function _updateState(
    id: DocumentUpload["id"],
    state: UploadStateInput,
  ) {
    if (!$auth.hasPermission(Permission.ValidateUploads)) {
      error(TAG, `Could not update upload state as permission is missing`);
      useToasts().error(
        $t("_permissionMissing", { permission: Permission.ValidateUploads }),
      );
      return ref(false);
    }
    updateState.value = { uploadId: id, state };
    return updateStateMutation.loading;
  }

  async function assignUser(
    id: DocumentUpload["id"],
    username:
      | NonNullable<DocumentUpload["assignedUser"]>["username"]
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
      uploadId: id,
      username: username,
      hasAccessUserData: $auth[Permission.AccessUserData],
    };
    return assignUserMutation.loading;
  }

  async function fetchDocumentDetailData(
    id: DocumentUpload["id"],
  ): Promise<void | UploadAdministrationDetailData> {
    const entry = data.value.find(
      (entry) => entry.state === "detail" && entry.data.id === id,
    );
    if (entry) {
      return entry.data as UploadAdministrationDetailData;
    }

    // Query Detail data
    const fetchQuery = useQueryV(queryCompleteData, {
      uploadId: id,
      hasInternalDataPermission: $auth[Permission.AccessInternalDocumentData],
      hasAccessUserData: $auth[Permission.AccessUserData],
    });
    return useQueryResult(fetchQuery, (result) => {
      const resultData = result.uploadsById;

      if (resultData.length === 1) {
        const entry = resultData[0]! as UploadAdministrationDetailData;
        const index = data.value.findIndex(({ data }) => data.id === entry.id);
        data.value[index].state = "detail";
        data.value[index].data = { ...entry };

        info(TAG, `Successfully fetched document data`).then(() => {
          debug(
            TAG,
            `Successfully fetched upload data for upload ${entry.id}`,
            { entry },
          );
        });
        return entry;
      } else {
        error(TAG, `Failed to fetch upload data for upload ${id}`, {
          id,
          resultData,
        });
      }
    });
  }

  const actions = {
    refetch,
    updateDocument,
    uploadDocument,
    updateState: _updateState,
    assignUser,
    fetchDocumentDetailData,
  };

  const administrationOverviewData = computed(() =>
    data.value.map(({ data }) => data as UploadAdministrationOverviewData),
  );
  const detailDataById = computed(
    () =>
      Object.fromEntries(
        data.value
          .filter(({ state }) => state === "detail")
          .map(({ data }) => data)
          .map((entry) => [entry.id, entry]),
      ) as {
        [
          key: UploadAdministrationDetailData["id"]
        ]: UploadAdministrationDetailData;
      },
  );

  const getters = {
    administrationOverviewData,
    detailDataById,
  };

  return { ...state, ...actions, ...getters };
});
