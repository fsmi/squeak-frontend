<template>
  <v-container>
    <v-row>
      <v-col md="4" sm="6" cols="12">
        <DateForm
          :date="DateTime.fromISO(model!.created)"
          :label="$t(`examAdministration.created.label`)"
          :tooltip="$t(`examAdministration.created.tooltip`)"
          hide-details="auto"
          type="datetime"
          variant="outlined"
        />
      </v-col>
      <v-col md="4" sm="6" cols="12">
        <DateForm
          :date="DateTime.fromISO(model!.document.date)"
          :label="$t(`examAdministration.examDate.label`)"
          :tooltip="$t(`examAdministration.examDate.tooltip`)"
          hide-details="auto"
          @update:iso="updateDocumentData({ date: $event })"
        />
      </v-col>
      <v-col md="4" sm="12" cols="12">
        <SemesterForm
          v-if="isSemester(model!.document.semester)"
          :semester="model!.document.semester"
          variant="outlined"
          hide-details="auto"
          @update:model-value="updateDocumentData({ semester: $event })"
        />
      </v-col>
      <v-col md="6" cols="12">
        <ExaminerSelection
          v-model="examinerIds"
          variant="outlined"
          hide-details="auto"
          @update:examiners="
            updateDocumentData({
              examinerIds: ($event ?? []).map(({ id }) => id),
            })
          "
        />
      </v-col>
      <v-col md="6" cols="12">
        <LectureSelection
          v-model="lectureIds"
          variant="outlined"
          create-unvalidated
          hide-details="auto"
          @update:lectures="
            updateDocumentData({
              lectureIds: ($event ?? []).map(({ id }) => id),
            })
          "
        />
      </v-col>
      <v-col cols="4">
        <CheckboxForm
          v-model="docDownloadable"
          :label="$t(`examAdministration.downloadable.label`)"
          :tooltip="$t(`examAdministration.downloadable.tooltip`)"
          hide-details="auto"
          @update:model-value="updateDocumentData({ downloadable: $event })"
        />
      </v-col>
      <v-col cols="4">
        <DocumentTypeSelect
          v-if="docType"
          v-model="docType"
          :items="[DocumentType.WrittenExam, DocumentType.WrittenMock]"
          hide-details="auto"
          @update="
            updateDocumentData({
              type: $event,
              // Adding the solutionType allows to correctly change the documentType and solutionType
              writtenExamData: { solutionType: docSolution },
            })
          "
        />
      </v-col>
      <v-col cols="4">
        <LanguageForm
          :language="fromAPILanguageCode(language)"
          variant="outlined"
          hide-details
          @update:lang-code-only="updateDocumentData({ language: $event })"
        />
      </v-col>
      <v-col cols="4">
        <CheckboxForm
          v-model="docPublic"
          :label="$t(`examAdministration.public.label`)"
          :tooltip="
            $t(
              docPublicDisabled
                ? `examAdministration.public.disabled`
                : `examAdministration.public.tooltip`,
            )
          "
          :disabled="docPublicDisabled"
          hide-details="auto"
          @update:model-value="updateDocumentData({ public: $event })"
        />
      </v-col>
      <v-col cols="8">
        <FileUpload
          :tooltip="$t(`examAdministration.fileUpload.tooltip`)"
          :download="
            !!model!.document.file
              ? () =>
                  downloadDocument(
                    model!.document.file!!,
                    `squeak_exam_${model!.document.id}`,
                  )
              : undefined
          "
          :accepted-mimes="['application/pdf']"
          hide-details="auto"
          @update:upload="
            uploadFileMutation.mutate({ documentId: model!.id, file: $event })
          "
        />
      </v-col>
      <v-col cols="6">
        <v-spacer />
      </v-col>
      <v-col cols="6">
        <DocumentRatingSelect
          :rating="Rating.Neutral"
          hide-details="auto"
          @update:model-value="updateDocumentData({ rating: $event })"
        />
      </v-col>
      <v-col cols="12">
        <CommentForm
          :label="$t(`examAdministration.internalComment.label`)"
          :tooltip="$t(`examAdministration.internalComment.tooltip`)"
          :comment="model!.document.internalComment"
          hide-details="auto"
          @update:model-value="
            updateDocumentData({ internalComment: { value: $event } })
          "
        />
      </v-col>
      <v-col cols="12">
        <CommentForm
          :label="$t(`examAdministration.publicComment.label`)"
          :tooltip="$t(`examAdministration.publicComment.tooltip`)"
          :comment="model!.document.publicComment"
          hide-details="auto"
          @update:model-value="
            updateDocumentData({ publicComment: { value: $event } })
          "
        />
      </v-col>
    </v-row>
  </v-container>
  <v-container v-if="model !== undefined">
    <v-row>
      <v-col>
        <v-container
          class="actions w-100 d-flex flex-column align-self-center"
          style="min-width: max-content"
        >
          <v-btn-group style="min-width: max-content">
            <v-btn
              v-if="
                model!.state === UploadState.Approved &&
                model!.document.public === true
              "
              style="min-width: max-content"
              color="primary"
              @click="() => updateUploadState(UploadState.Approved, false)"
            >
              {{
                $t("protocolAdministration.stateChange.acceptAndDontPublish")
              }}
            </v-btn>
            <v-btn
              v-else
              style="min-width: max-content"
              color="primary"
              @click="() => updateUploadState(UploadState.Approved, true)"
            >
              {{ $t("protocolAdministration.stateChange.acceptAndPublish") }}
            </v-btn>
            <v-btn
              color="primary"
              variant="tonal"
              style="min-width: max-content"
            >
              <v-icon :icon="mdiChevronDown"></v-icon>

              <v-menu activator="parent">
                <v-list>
                  <v-list-item
                    v-if="model!.state !== UploadState.Approved"
                    @click="
                      () => updateUploadState(UploadState.Approved, false)
                    "
                  >
                    {{
                      $t(
                        "protocolAdministration.stateChange.acceptAndDontPublish",
                      )
                    }}
                  </v-list-item>
                  <v-list-item
                    v-if="model!.state !== UploadState.Pending"
                    @click="() => updateUploadState(UploadState.Pending, false)"
                  >
                    {{ $t("protocolAdministration.stateChange.resetState") }}
                  </v-list-item>

                  <v-list-item
                    v-if="model!.state !== UploadState.Rejected"
                    @click="
                      () => updateUploadState(UploadState.Rejected, false)
                    "
                  >
                    {{
                      $t(
                        "protocolAdministration.stateChange.declineButtonLabel",
                      )
                    }}
                  </v-list-item>
                </v-list>
              </v-menu>
            </v-btn>
          </v-btn-group>
        </v-container>
      </v-col>
      <v-col>
        <AssignableUser
          :model-value="model!.assignedUser?.username"
          hide-details="auto"
          variant="outlined"
          :disabled="
            !$auth.hasPermission(Permission.AssignUsers) ||
            model!.state !== UploadState.Pending
          "
          @update:user="updateAssignedUser($event.username)"
          @clear="updateAssignedUser(undefined)"
        />
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { effect, ref, watch } from "vue";
import { type ExamRequestPart, useExamRequests } from "@/stores/examRequests";
import { mdiChevronDown } from "@mdi/js";
import {
  UploadState,
  type DocumentUpdateInput,
  DocumentType,
  Rating,
  SolutionType,
  type WrittenExam,
  type User,
  Permission,
  type DocumentUpload,
  type UploadResult,
} from "@/model/generated/graphql";
import ExaminerSelection from "@/components/form/ExaminerSelection.vue";
import LectureSelection from "@/components/form/LectureSelection.vue";
import DocumentTypeSelect from "@/components/form/DocumentTypeSelect.vue";
import SolutionTypeSelect from "@/components/form/SolutionTypeSelect.vue";
import DateForm from "@/components/form/DateForm.vue";
import { DateTime } from "luxon";
import SemesterForm from "@/components/form/SemesterForm.vue";
import { isSemester } from "@/utils/Semester";
import { downloadDocument } from "@/utils/ViewDocument";
import { useLectures } from "@/stores/lectures";
import { useExaminers } from "@/stores/examiners";
import CommentForm from "@/components/form/CommentForm.vue";
import FileUpload from "@/components/form/FileUpload.vue";
import CheckboxForm from "@/components/form/CheckboxForm.vue";
import { computed } from "vue";
import DocumentRatingSelect from "@/components/form/DocumentRatingSelect.vue";
import { UploadStateToLocalizationId } from "@/utils/UploadState";
import { getCombinedIds } from "@/utils/DataParsingService";
import AssignableUser from "../form/AssignableUser.vue";
import { useAuth } from "@/stores/auth";
import LanguageForm from "../form/LanguageForm.vue";
import { useI18n } from "vue-i18n";
import { useToasts } from "@/stores/toasts";
import { useMutation, useQuery } from "@vue/apollo-composable";
import { graphql } from "@/model/generated";
import {
  updateDocumentDataMutation,
  updateDocumentFileMutation,
} from "@/utils/DocumentData";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import { useFilePreview } from "@/stores/filePreview";
import type { GraphqlResponseType } from "@/utils/Apollo";
import type { UploadDetailData } from "@/pages/settings/protocols.vue";
import { fromAPILanguageCode, type LanguageCodes } from "@/utils/Locale";

const TAG = "UploadDetail";

const props = defineProps<{
  upload: UploadDetailData;
}>();

const $toast = useToasts();
const { t } = useI18n();

// const uploadData = computed(
//   () => result.value?.uploadsById[0] ?? ({} as DocumentUpload),
// );
const emits = defineEmits(["update:stateChange"]);
const model = ref(props.upload);

const _updateDocumentDataMutation = updateDocumentDataMutation();
useMutationResult(_updateDocumentDataMutation, (data) => {
  const resultData = data.updateDocumentData;

  if (
    resultData.__typename === "OralExam" ||
    resultData.__typename === "WrittenExam"
  ) {
    // query.refetch();
    info(TAG, `Sucessfully updated document data`).then(() =>
      debug(TAG, `Mutation result`, resultData),
    );
    $toast.success(
      t("protocolAdministration.protocolOverview.uploadUpdatedToastMessage", {
        uploadTag: model.value!.tag,
      }),
    );
  } else {
    error(TAG, `Failed updating document data`, resultData);
    $toast.error(resultData.errorCode + " - " + resultData.msg);
  }
});

const updateDocumentData = async (update: DocumentUpdateInput) => {
  info(TAG, `Attempting to update document data`, update);
  _updateDocumentDataMutation.mutate({
    documentId: model.value!.document.id,
    documentData: update,
  });
};

const updateUploadMutation = useMutation(
  graphql(`
    mutation updateUploadState(
      $uploadId: UploadId!
      $public: Boolean!
      $state: UploadStateInput!
    ) {
      updateUploadState(
        public: $public
        uploadId: $uploadId
        uploadInput: $state
      ) {
        __typename
        ... on DocumentUpload {
          tag
        }
        ... on Error {
          errorCode
          msg
        }
      }
    }
  `),
);
useMutationResult(updateUploadMutation, (data) => {
  const resultData = data.updateUploadState;

  if (resultData.__typename === "DocumentUpload") {
    emits("update:stateChange");
    info(TAG, `Sucessfully uploaded document for ${model.value.id}`).then(() =>
      debug(TAG, `Mutation result`, resultData),
    );
    $toast.success(
      t("protocolAdministration.protocolOverview.uploadUpdatedToastMessage", {
        uploadTag: model.value!.tag,
      }),
    );
  } else {
    error(TAG, `Failed uploading document for ${model.value.id}`, resultData);
    $toast.error(resultData.errorCode + " - " + resultData.msg);
  }
});
const updateUploadState = async (
  state: UploadState,
  isPublic: boolean = false,
) => {
  info(TAG, `Attempting to upload document for ${model.value.id}`, {
    state,
    isPublic,
  });
  updateUploadMutation.mutate({
    uploadId: model.value!.id,
    public: isPublic,
    state: { state },
  });
};

const uploadFileMutation = updateDocumentFileMutation();
useMutationResult(uploadFileMutation, (data) => {
  const resultData = data.updateDocumentFile;

  if (
    resultData.__typename === "OralExam" ||
    resultData.__typename === "WrittenExam"
  ) {
    emits("update:stateChange");
    // query.refetch();
    info(TAG, `Sucessfully uploaded document for ${model.value.id}`).then(() =>
      debug(TAG, `Mutation result`, resultData),
    );
    $toast.success(
      t("protocolAdministration.protocolOverview.uploadUpdatedToastMessage", {
        uploadTag: model.value!.tag,
      }),
    );
  } else {
    error(TAG, `Failed uploading document for ${model.value.id}`, resultData);
    $toast.error(resultData.errorCode + " - " + resultData.msg);
  }
});

const docPublic = ref(model.value.document.public);
const docDownloadable = ref(model.value.document.downloadable);
const docPublicDisabled = computed(
  () =>
    model.value!.state !== UploadState.Approved ||
    !model.value!.document.file ||
    !$examiners.allValidated(model.value!.document.examiners) ||
    !$lectures.allValidated(model.value!.document.lectures),
);
const docType = ref<DocumentType>(model.value.document.type);
const docSolution = ref<SolutionType>(
  (model.value.document as WrittenExam).solution ?? SolutionType.None,
);

const $examiners = useExaminers();
const $lectures = useLectures();
const $auth = useAuth();

const examinerIds = ref<string[]>(
  getCombinedIds(model.value.document.examiners),
);
const lectureIds = ref<string[]>(getCombinedIds(model.value.document.lectures));
const language = ref<LanguageCodes>(
  model.value.document.language as LanguageCodes,
);

const assignUserMutation = useMutation(
  graphql(`
    mutation assignUser($requestId: RequestId!, $username: String) {
      assignUserToExamRequest(requestId: $requestId, username: $username) {
        __typename
        ... on ExamRequest {
          assignedUser {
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

const updateAssignedUser = (user: User["username"] | undefined) => {
  assignUserMutation.mutate({ requestId: model.value!.id, username: user });
};

// const updateDocumentData = (documentData: DocumentUpdateInput) => {
//   $examRequests.updateDocument(model.value.document.id, documentData);
// };

// const updateUploadState = (state: UploadState) => {
//   $examRequests.updateState(model.value.id, state);
// };

// const updateAssignedUser = (user: User["username"] | undefined) => {
//   $examRequests.assignUser(model.value.id, user);
// };
</script>
