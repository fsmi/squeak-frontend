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
          model.internalComment &&
          $auth.hasPermission(Permission.AccessInternalDocumentData)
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
            <DocumentTypeSelect
              v-model="model.type"
              hide-details="auto"
              readonly
            />
          </v-col>
          <v-col cols="4">
            <LanguageForm
              :language="fromAPILanguageCode(model.language as LanguageCodes)"
              @update:model-value="
                updateDocumentData({ language: toAPILanguageCode($event) })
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
              :label="model.file ? model.id : undefined"
              :tooltip="$t(`documentDetail.fileUpload.tooltip`)"
              :download="
                !!model.file
                  ? () =>
                      downloadDocument(
                        model!.file!!,
                        `squeak_exam_${props.documentId}`,
                      )
                  : undefined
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
                  type: model.type,
                })
              "
            />
          </v-col>
          <v-col cols="12">
            <CommentForm
              v-if="$auth.hasPermission(Permission.AccessInternalDocumentData)"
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
    <v-container v-if="model.metadata.length > 0">
      <v-row>
        <v-col class="font-weight-bold text-h6">{{
          $t("documentSelection.documentDetail.metadataTitle")
        }}</v-col>
      </v-row>
      <v-row>
        <template
          v-for="{ key, sm, md } in documentDetailMetadataOrder[model.type]"
          :key="key"
        >
          <v-col
            v-if="(metadatas ?? {})[key]"
            class="d-flex justify-center align-center ma-0 px-2 pt-2"
            :sm="sm"
            :md="md"
          >
            <component
              :is="metadataFormComponents[key]"
              v-if="(metadatas ?? {})[key]"
              class="mt-2"
              :metadata="
                parseMetadataPair(
                  metadatas![key],
                  $metadata.metadatas.value[model.type],
                )
              "
              :sizes="{ sm: 12, cols: 12 }"
              :multiple="key === 'course_list'"
              density="compact"
              readonly
              simple
              hide-details
            />
          </v-col>
        </template>
      </v-row>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable";
import { graphql } from "@/model/generated";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import {
  Permission,
  type Document,
  type DocumentUpdateInput,
  type MetadataPair,
  type WrittenExam,
} from "@/model/generated/graphql";
import { parseMetadataPair } from "@/utils/MetadataOperation";
import { storeToRefs } from "pinia";
import { useMetadata } from "@/stores/metadata";
import { metadataFormComponents } from "@/utils/MetadataFormComponents";
import { documentDetailMetadataOrder } from "@/config/constants";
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
import { downloadDocument } from "@/utils/ViewDocument";
import CommentForm from "../form/CommentForm.vue";
import { useExaminers } from "@/stores/examiners";
import { useLectures } from "@/stores/lectures";
import { getCombinedIds } from "@/utils/DataParsingService";
import { useAuth } from "@/stores/auth";
import { useFilePreview } from "@/stores/filePreview";
import LanguageForm from "@/components/form/LanguageForm.vue";
import {
  fromAPILanguageCode,
  type LanguageCodes,
  toAPILanguageCode,
} from "@/utils/Locale";

const TAG = "DocumentDetail";

const $metadata = storeToRefs(useMetadata());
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
      language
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
  model.value?.metadata.reduce(
    (acc, cur) => {
      acc[cur.key] = cur;
      return acc;
    },
    {} as { [key: string]: MetadataPair },
  ),
);

const docPublicDisabled = computed(
  () =>
    !model.value!.file ||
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
