<template>
  <v-progress-linear v-if="model === undefined" indeterminate />
  <template v-else>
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
          <ChangeDocumentTypeDialog
            :from-document-type="model.document.type"
            :current-metadata="metadata"
            @on:abort="docType = $event"
            @on:submit="
              (type, metadata) => {
                updateDocumentData({
                  type,
                  // Adding the solutionType allows to correctly change the documentType and solutionType
                  metadata: metadata.map((m) => ({
                    key: m.key,
                    value: metadataToInput(m),
                  })),
                });
              }
            "
          >
            <template #activator="{ activate }">
              <DocumentTypeSelect
                v-if="docType"
                v-model="docType"
                :items="[
                  DocumentType.OralExam,
                  DocumentType.OralReexam,
                  DocumentType.WrittenTranscript,
                ]"
                hide-details="auto"
                @update:model-value="activate($event)"
              />
            </template>
          </ChangeDocumentTypeDialog>
        </v-col>
        <v-col cols="4">
          <LanguageForm
            :language="fromAPILanguageCodes(languages)"
            variant="outlined"
            hide-details
            @update:lang-code-only="updateDocumentData({ languages: $event })"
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
            :label="
              model.document.file || model.document.originalFile
                ? model.id
                : undefined
            "
            :tooltip="$t(`examAdministration.fileUpload.tooltip`)"
            :download="
              !!model!.document.file
                ? () => useViewDocument(model!.document.file!!)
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
            :rating="model.document.rating"
            hide-details="auto"
            @update:model-value="updateDocumentData({ rating: $event })"
          />
        </v-col>
        <v-col cols="12">
          <CommentForm
            v-if="$auth[Permission.AccessInternalDocumentData]"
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
    <v-container v-if="hasMetadataDefined">
      <v-row>
        <v-col class="font-weight-bold text-h6" cols="12">{{
          $t("documentSelection.documentDetail.metadataTitle")
        }}</v-col>
        <v-col class="ma-0 pa-0" cols="12">
          <MetadataAdministration
            :metadata="metadata"
            :type="model!.document.type"
            @update="updateDocumentData({ metadata: $event })"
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
                  model!.state === UploadState.Pending &&
                  model!.document.public == true
                "
                style="min-width: max-content"
                color="primary"
                :disabled="!$auth[Permission.ValidateUploads]"
                @click="() => updateUploadState(UploadState.Approved, true)"
              >
                {{ $t("protocolAdministration.stateChange.acceptAndPublish") }}
              </v-btn>
              <v-btn
                v-else-if="
                  model!.state === UploadState.Pending &&
                  model!.document.public === false
                "
                style="min-width: max-content"
                color="primary"
                :disabled="!$auth[Permission.ValidateUploads]"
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
                :disabled="!$auth[Permission.ValidateUploads]"
                @click="() => updateUploadState(UploadState.Pending, false)"
              >
                {{ $t("protocolAdministration.stateChange.resetState") }}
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
                      :disabled="!$auth[Permission.ValidateUploads]"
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
                      :disabled="!$auth[Permission.ValidateUploads]"
                      @click="
                        () => updateUploadState(UploadState.Pending, false)
                      "
                    >
                      {{ $t("protocolAdministration.stateChange.resetState") }}
                    </v-list-item>

                    <v-list-item
                      v-if="model!.state !== UploadState.Rejected"
                      :disabled="!$auth[Permission.ValidateUploads]"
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
        <v-col v-if="$auth[Permission.AccessUserData]">
          <AssignableUser
            :model-value="model!.assignedUser?.identifier"
            hide-details="auto"
            variant="outlined"
            :disabled="
              !$auth[Permission.AssignUsers] ||
              model!.state !== UploadState.Pending
            "
            @update:user="updateAssignedUser($event.identifier)"
            @clear="updateAssignedUser(undefined)"
          />
        </v-col>
      </v-row>
    </v-container>
  </template>
</template>
<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { mdiChevronDown } from "@mdi/js";
import {
  UploadState,
  type DocumentUpdateInput,
  DocumentType,
  type User,
  Permission,
} from "@/model/generated/graphql";
import ExaminerSelection from "@/components/form/ExaminerSelection.vue";
import LectureSelection from "@/components/form/LectureSelection.vue";
import DocumentTypeSelect from "@/components/form/DocumentTypeSelect.vue";
import DateForm from "@/components/form/DateForm.vue";
import { DateTime } from "luxon";
import SemesterForm from "@/components/form/SemesterForm.vue";
import { isSemester } from "@/utils/Semester";
import { useViewDocument } from "@/utils/ViewDocument";
import { useLectures } from "@/stores/lectures";
import { useExaminers } from "@/stores/examiners";
import CommentForm from "@/components/form/CommentForm.vue";
import FileUpload from "@/components/form/FileUpload.vue";
import CheckboxForm from "@/components/form/CheckboxForm.vue";
import { computed } from "vue";
import DocumentRatingSelect from "@/components/form/DocumentRatingSelect.vue";
import { getCombinedIds } from "@/utils/DataParsingService";
import AssignableUser from "../form/AssignableUser.vue";
import { useAuth } from "@/stores/auth";
import LanguageForm from "../form/LanguageForm.vue";
import { useI18n } from "vue-i18n";
import { useToasts } from "@/stores/toasts";
import {
  updateDocumentDataMutation,
  updateDocumentFileMutation,
} from "@/utils/DocumentData";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import { fromAPILanguageCodes, type LanguageCodes } from "@/utils/Locale";
import {
  useUploads,
  type UploadAdministrationDetailData,
} from "@/stores/uploads";
import { useFilePreview } from "@/stores/filePreview";
import ChangeDocumentTypeDialog from "../changeDocumentTypeDialog/ChangeDocumentTypeDialog.vue";
import {
  metadataToInput,
  parseMetadataPair,
  type Metadata,
  type WithValue,
} from "@/utils/MetadataOperation";
import { useLazyQuery } from "@vue/apollo-composable/compat";
import { graphql } from "@/model/generated";
import { useMetadata } from "@/stores/metadata";
import type { GraphqlResponseType } from "@/utils/Apollo";
import MetadataAdministration from "../metadataAdministration/MetadataAdministration.vue";

const TAG = "UploadDetail";

const props = defineProps<{
  upload?: UploadAdministrationDetailData;
  uploadId?: UploadAdministrationDetailData["id"];
}>();

const $toast = useToasts();
const { t } = useI18n();
const $uploads = useUploads();
const $file = useFilePreview();
const $metadata = useMetadata();
const $examiners = useExaminers();
const $lectures = useLectures();
const $auth = useAuth();

const hasMetadataDefined = computed(
  () =>
    ($metadata.definitions[model.value?.document.type as DocumentType] ?? [])
      .length > 0,
);

const emits = defineEmits<{
  "update:stateChange": [];
  update: [];
}>();
const model = ref<UploadAdministrationDetailData>();
const docPublic = ref(model.value?.document.public);
const docDownloadable = ref(model.value?.document.downloadable);
const docPublicDisabled = computed(
  () =>
    model.value!.state !== UploadState.Approved ||
    !(model.value?.document.file || model.value?.document.originalFile) ||
    !$examiners.allValidated(model.value!.document.examiners) ||
    !$lectures.allValidated(model.value!.document.lectures),
);
const docType = ref<DocumentType | undefined>(model.value?.document.type);

const examinerIds = ref<string[]>(
  getCombinedIds(model.value?.document.examiners),
);
const lectureIds = ref<string[]>(
  getCombinedIds(model.value?.document.lectures),
);
const languages = ref<LanguageCodes[]>(
  model.value?.document.languages as LanguageCodes[],
);

const metadataQuery = useLazyQuery(
  graphql(`
    query getMetadataForUpload($documentId: DocumentId!) {
      documentsById(ids: [$documentId]) {
        metadata {
          key
          value {
            json
          }
          type
        }
      }
    }
  `),
);

if (props.upload === undefined) {
  $uploads.fetchDocumentDetailData(props.uploadId!).then((data) => {
    $file.preview(data!.document.file);
    model.value = data!;
    docPublic.value = model.value.document.public;
    docDownloadable.value = model.value.document.downloadable;
    docType.value = model.value.document.type;
    examinerIds.value = getCombinedIds(model.value?.document.examiners);
    lectureIds.value = getCombinedIds(model.value?.document.lectures);
    languages.value = model.value?.document.languages as LanguageCodes[];

    metadataQuery.load(undefined, { documentId: data!.document.id });
  });
} else {
  model.value = props.upload as UploadAdministrationDetailData;
}

watch(props, () => {
  if (props.upload) {
    model.value = props.upload;
  } else if (props.uploadId) {
    $uploads.fetchDocumentDetailData(props.uploadId).then((data) => {
      if (data) {
        model.value = data;
        $file.preview(data.document.file);
      }
    });
  } else {
    $file.preview(undefined);
  }
});

const _updateDocumentDataMutation = updateDocumentDataMutation();
useMutationResult(_updateDocumentDataMutation, (data) => {
  const resultData = data.updateDocumentData;

  if (
    resultData.__typename === "OralExam" ||
    resultData.__typename === "WrittenExam"
  ) {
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
  $uploads.updateDocument(model.value!.document.id, update);
};

const updateUploadState = async (
  state: UploadState,
  isPublic: boolean = false,
) => {
  info(TAG, `Attempting to upload document for ${model.value?.id}`, {
    state,
    isPublic,
  });
  $uploads.updateState(model.value!.id, { state });
  emits("update:stateChange");
};

const uploadFileMutation = updateDocumentFileMutation();
useMutationResult(uploadFileMutation, (data) => {
  const resultData = data.updateDocumentFile;

  if (
    resultData.__typename === "OralExam" ||
    resultData.__typename === "WrittenExam"
  ) {
    emits("update:stateChange");
    info(TAG, `Sucessfully uploaded document for ${model.value!.id}`).then(() =>
      debug(TAG, `Mutation result`, resultData),
    );
    $toast.success(
      t("protocolAdministration.protocolOverview.uploadUpdatedToastMessage", {
        uploadTag: model.value!.tag,
      }),
    );
  } else {
    error(TAG, `Failed uploading document for ${model.value?.id}`, resultData);
    $toast.error(resultData.errorCode + " - " + resultData.msg);
  }
});

const updateAssignedUser = (user: User["identifier"] | undefined) => {
  $uploads.assignUser(model.value!.id, user);
};

type MetadataQueryResponse = GraphqlResponseType<
  typeof metadataQuery
>["documentsById"][0];
type MetadataQueryResponseData = MetadataQueryResponse extends infer U
  ? U extends null
    ? never
    : "metadata" extends keyof U
      ? U["metadata"]
      : never
  : never;
const metadataQueryResult = ref<MetadataQueryResponseData>();

useQueryResult(
  metadataQuery,
  (data) => {
    if (data.documentsById.length === 1) {
      info(TAG, `Successfully fetched metadata for upload ${model.value?.id}`);
      metadataQueryResult.value = [...data.documentsById[0]!.metadata];
    } else {
      error(TAG, `failed to fetch metadata for upload ${model.value?.id}`, {
        err: data,
      });
      useToasts().error(`Failed to fetch document`);
    }
  },
  false,
);
const metadata = ref<WithValue<Metadata>[]>([]);
watch([$metadata.definitions, metadataQueryResult, model], ([cur]) => {
  if (metadataQueryResult.value === undefined) {
    return [];
  }
  if (model.value === undefined) {
    return [];
  }
  if (cur[model.value!.document.type] === undefined) {
    return [];
  }

  metadata.value = metadataQueryResult.value!.map((result) =>
    parseMetadataPair(
      result,
      $metadata.metadataByKey(model.value!.document.type, result.key)!,
    ),
  );
});

onBeforeUnmount(() => $file.preview(undefined));
</script>
