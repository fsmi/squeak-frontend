<template>
  <v-progress-linear v-if="model === undefined" indeterminate />
  <div v-else>
    <template v-if="!edit">
      <v-text-field
        :label="$t('documentSelection.documentDetail.dateLabel')"
        :model-value="$d(new Date(model.date))"
        readonly
        variant="plain"
        hide-details
      />
      <v-text-field
        v-if="model.publishedOn"
        :label="$t('documentSelection.documentDetail.publishedLabel')"
        :model-value="$d(new Date(model.publishedOn))"
        readonly
        variant="plain"
        hide-details
      />
      <v-text-field
        v-if="
          model.internalComment && $auth[Permission.AccessInternalDocumentData]
        "
        :label="$t('documentSelection.documentDetail.internalCommentLabel')"
        :model-value="model.internalComment"
        readonly
        variant="plain"
        hide-details
      />
      <v-text-field
        v-if="model.publicComment"
        :label="$t('documentSelection.documentDetail.publicCommentLabel')"
        :model-value="model.publicComment"
        readonly
        variant="plain"
        hide-details
      />
    </template>
    <template v-else>
      <v-container>
        <v-row>
          <v-col md="4" sm="6" cols="12">
            <DateForm
              :date="DateTime.fromISO(model.date)"
              :label="$t(`documentDetail.examDate.label`)"
              :tooltip="$t(`documentDetail.examDate.tooltip`)"
              hide-details="auto"
              @update:iso="updateDocumentData({ date: $event })"
            />
          </v-col>
          <v-col md="4" sm="12" cols="12">
            <SemesterForm
              v-if="isSemester(model.semester)"
              :semester="model.semester"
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
              v-model="model.downloadable"
              :label="$t(`documentDetail.downloadable.label`)"
              :tooltip="$t(`documentDetail.downloadable.tooltip`)"
              hide-details="auto"
              @update:model-value="updateDocumentData({ downloadable: $event })"
            />
          </v-col>
          <v-col cols="4">
            <ChangeDocumentTypeDialog
              :from-document-type="model.type"
              :current-metadata="metadatas ?? []"
              @on:abort="model.type = $event"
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
                  :model-value="model.type"
                  hide-details="auto"
                  :readonly="!edit"
                  @update:model-value="activate($event)"
                />
              </template>
            </ChangeDocumentTypeDialog>
          </v-col>
          <v-col cols="4">
            <LanguageForm
              :languages="
                fromAPILanguageCodes(model.languages as LanguageCodes[])
              "
              @update:model-value="
                updateDocumentData({ languages: toAPILanguageCodes($event) })
              "
            />
          </v-col>
          <v-col cols="4">
            <CheckboxForm
              v-model="model.public"
              :label="$t(`documentDetail.public.label`)"
              :tooltip="
                $t(
                  docPublicDisabled
                    ? `documentDetail.public.disabled`
                    : `documentDetail.public.tooltip`,
                )
              "
              :disabled="docPublicDisabled"
              hide-details="auto"
              @update:model-value="updateDocumentData({ public: $event })"
            />
          </v-col>
          <v-col cols="8">
            <FileUpload
              :label="model.file || model.originalFile ? model.id : undefined"
              :tooltip="$t(`documentDetail.fileUpload.tooltip`)"
              :download="
                !!model.file ? () => useViewDocument(model!.file!!) : undefined
              "
              hide-details="auto"
              :clearable="false"
              :accepted-mimes="['application/pdf']"
              @update:upload="
                uploadDocumentMutation.mutate({ documentId, file: $event })
              "
            />
          </v-col>
          <v-col cols="6">
            <DocumentRatingSelect
              :rating="model.rating"
              hide-details="auto"
              @update:model-value="updateDocumentData({ rating: $event })"
            />
          </v-col>
          <v-col v-if="'solution' in model" cols="6">
            <SolutionTypeSelect
              :solution="(model as WrittenExam).solution"
              hide-details="auto"
              @update:model-value="
                updateDocumentData({
                  writtenExamData: { solutionType: $event },
                  // Adding the docType allows to correctly change the documentType and solutionType
                  type: model!.type,
                })
              "
            />
          </v-col>
          <v-col cols="12">
            <CommentForm
              v-if="$auth[Permission.AccessInternalDocumentData]"
              :label="$t(`documentDetail.internalComment.label`)"
              :tooltip="$t(`documentDetail.internalComment.tooltip`)"
              :comment="model.internalComment"
              hide-details="auto"
              @update:model-value="
                updateDocumentData({ internalComment: { value: $event } })
              "
            />
          </v-col>
          <v-col cols="12">
            <CommentForm
              :label="$t(`documentDetail.publicComment.label`)"
              :tooltip="$t(`documentDetail.publicComment.tooltip`)"
              :comment="model.publicComment"
              hide-details="auto"
              @update:model-value="
                updateDocumentData({ publicComment: { value: $event } })
              "
            />
          </v-col>
        </v-row>
      </v-container>
    </template>
    <v-container v-if="($metadata.metadata(model.type) ?? []).length > 0">
      <v-row>
        <v-col class="font-weight-bold text-h6" cols="12">{{
          $t("documentSelection.documentDetail.metadataTitle")
        }}</v-col>
        <v-col class="ma-0 pa-0" cols="12">
          <MetadataAdministration
            :metadata="metadatas ?? []"
            :type="model.type"
            :readonly="!edit"
            @update="updateDocumentData({ metadata: $event })"
          />
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable/compat";
import { graphql } from "@/model/generated";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import {
  Permission,
  type Document,
  type DocumentUpdateInput,
  type WrittenExam,
} from "@/model/generated/graphql";
import { metadataToInput, parseMetadataPair } from "@/utils/MetadataOperation";
import { useMetadata } from "@/stores/metadata";
import { DateTime } from "luxon";
import SemesterForm from "../form/SemesterForm.vue";
import DateForm from "../form/DateForm.vue";
import { isSemester } from "@/utils/Semester";
import ExaminerSelection from "../form/ExaminerSelection.vue";
import LectureSelection from "../form/LectureSelection.vue";
import CheckboxForm from "../form/CheckboxForm.vue";
import DocumentTypeSelect from "../form/DocumentTypeSelect.vue";
import FileUpload from "../form/FileUpload.vue";
import DocumentRatingSelect from "../form/DocumentRatingSelect.vue";
import SolutionTypeSelect from "../form/SolutionTypeSelect.vue";
import {
  updateDocumentDataMutation,
  updateDocumentFileMutation,
} from "@/utils/DocumentData";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import { useToasts } from "@/stores/toasts";
import { $t } from "@/i18n";
import { useViewDocument } from "@/utils/ViewDocument";
import CommentForm from "../form/CommentForm.vue";
import { useExaminers } from "@/stores/examiners";
import { useLectures } from "@/stores/lectures";
import { getCombinedIds } from "@/utils/DataParsingService";
import { useAuth } from "@/stores/auth";
import { useFilePreview } from "@/stores/filePreview";
import LanguageForm from "@/components/form/LanguageForm.vue";
import {
  fromAPILanguageCode,
  fromAPILanguageCodes,
  type LanguageCodes,
  toAPILanguageCode,
  toAPILanguageCodes,
} from "@/utils/Locale";
import MetadataAdministration from "@/components/metadataAdministration/MetadataAdministration.vue";
import ChangeDocumentTypeDialog from "@/components/changeDocumentTypeDialog/ChangeDocumentTypeDialog.vue";

const TAG = "DocumentDetail";

const $metadata = useMetadata();
const $examiners = useExaminers();
const $lectures = useLectures();
const $auth = useAuth();
const $file = useFilePreview();

const props = defineProps<{
  documentId: string;
  edit?: boolean;
}>();

const model = ref<Document>();
const examinerIds = ref<string[]>([]);
const lectureIds = ref<string[]>([]);

const emit = defineEmits<{
  (e: "update:data", v: Document): void;
}>();

const documentDetails = graphql(`
  query fetchDocumentDetailData(
    $documentId: DocumentId!
    $hasMetadataPermission: Boolean!
    $hasInternalDataPermission: Boolean!
  ) {
    documentsById(ids: [$documentId]) {
      id
      date
      semester
      publicComment
      internalComment @include(if: $hasInternalDataPermission)
      publishedOn
      downloadable
      type
      file
      faculty {
        displayName
        id
      }
      lectures {
        displayName
        id
      }
      examiners {
        displayName
        id
      }
      public
      languages
      rating
      metadata @include(if: $hasMetadataPermission) {
        key
        value {
          json
        }
      }
      ... on WrittenExam {
        solution
      }
    }
  }
`);

const query = useQuery(
  documentDetails,
  {
    documentId: props.documentId,
    hasMetadataPermission: $auth[Permission.AccessDocumentMetadata],
    hasInternalDataPermission: $auth[Permission.AccessInternalDocumentData],
  },
  { errorPolicy: "all" },
);
const refetch = () => {
  query.refetch({
    documentId: props.documentId,
    hasMetadataPermission: $auth[Permission.AccessDocumentMetadata],
    hasInternalDataPermission: $auth[Permission.AccessInternalDocumentData],
  });
};
watch(() => props.documentId, refetch);
useQueryResult(
  query,
  (data) => {
    if (
      data.documentsById.length === 1 &&
      data.documentsById[0]!.id === props.documentId
    ) {
      info(TAG, `Successfully fetched document data`);
      model.value = { ...data.documentsById[0]! } as Document;
      examinerIds.value = getCombinedIds(model.value!.examiners);
      lectureIds.value = getCombinedIds(model.value!.lectures);
      emit("update:data", model.value!);
      if (model.value!.file !== undefined) {
        $file.preview(model.value!.file);
      }
    } else {
      error(TAG, `failed to fetch document data`, { err: data });
      useToasts().error(`Failed to fetch document`);
    }
  },
  false,
);
const metadatas = computed(() =>
  model.value?.metadata.map((m) =>
    parseMetadataPair(m, $metadata.metadataByKey(model.value!.type, m.key)!),
  ),
);

const docPublicDisabled = computed(
  () =>
    !(model.value?.file || model.value?.originalFile) ||
    !$examiners.allValidated(model.value!.examiners) ||
    !$lectures.allValidated(model.value!.lectures),
);

const updateDocumentMutation = updateDocumentDataMutation();
useMutationResult(updateDocumentMutation, (data) => {
  const resultData = data.updateDocumentData;

  if (
    resultData.__typename === "WrittenExam" ||
    resultData.__typename === "OralExam"
  ) {
    debug(TAG, `Successfully updated document ${props.documentId}`, {
      resultData,
    });
    useToasts().success(
      $t("documentDetail.requestDocumentDataUpdatedToastMessage"),
    );
    refetch();
  } else {
    error(TAG, `Update document ${props.documentId} of exam request failed`, {
      resultData,
    });
    useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
  }
});
const updateDocumentData = (documentData: DocumentUpdateInput) => {
  updateDocumentMutation.mutate({ documentId: props.documentId, documentData });
};

const uploadDocumentMutation = updateDocumentFileMutation();
useMutationResult(uploadDocumentMutation, (result) => {
  const resultData = result.updateDocumentFile;

  if (
    resultData.__typename === "WrittenExam" ||
    resultData.__typename === "OralExam"
  ) {
    debug(TAG, `Successfully uploaded file for document ${props.documentId}`);
    useToasts().success(
      $t("documentDetail.requestUploadedDocumentToastMessage"),
    );
    model.value!.file = resultData.file;
  } else {
    error(TAG, `Could not upload document ${props.documentId}`, { resultData });
    useToasts().error(`${resultData.errorCode} - ${resultData.msg}`);
  }
});

onBeforeUnmount(() => $file.preview(undefined));
</script>

<style scoped></style>
