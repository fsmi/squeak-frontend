<template>
  <v-row justify="center" class="pa-4">
    <v-card class="v-col-12 pb-9" max-width="1000">
      <v-stepper
        v-model="currentStep"
        min-height="700"
        :alt-labels="!mobile"
        elevation="0"
        color="primary"
        :mobile="mobile"
        @update:model-value="
          manualValidityChecker(lastStep);
          lastStep = currentStep;
          seenSteps[currentStep] = currentStep;
        "
      >
        <template #default="{ next, prev }">
          <v-stepper-header class="elevation-0">
            <template v-for="(step, i) in uploadSteps" :key="step.name">
              <v-divider v-if="i" />
              <v-stepper-item
                v-if="step.visible?.value ?? true"
                :value="step.name"
                :title="t('protocolUpload.steps.' + step.name)"
                :editable="
                  step.name !== 'validateProtocol' && step.name in seenSteps
                "
                :complete="step.valid.value === true"
                :error="!step.valid.value"
              >
                <template #icon>
                  <v-icon :icon="step.icon" />
                </template>
              </v-stepper-item>
            </template>
          </v-stepper-header>
          <v-stepper-window>
            <v-stepper-window-item value="landingPage">
              <ProtocolUploadLanding />
            </v-stepper-window-item>
            <v-stepper-window-item value="examType">
              <v-form
                v-model="uploadSteps[uploadStepIndex[currentStep]].valid.value"
                @submit.prevent
              >
                <v-row justify="space-between" prevent class="ma-0 ga-2">
                  <SemesterForm
                    :semester="semester"
                    hide-details
                    class="px-0 v-col"
                    @update="semester = $event"
                  />
                  <DateForm
                    :date="date"
                    pickable
                    class="v-col px-0"
                    @update="date = $event"
                  />
                </v-row>
                <v-row class="ma-0" justify="space-between">
                  <v-col class="ma-0 pa-0" :cols="12" :sm="6" :md="3">
                    <DocumentTypeSelect
                      v-model="type"
                      :items="[
                        DocumentType.OralExam,
                        DocumentType.OralReexam,
                        DocumentType.WrittenTranscript,
                      ]"
                      :rules="[(key: unknown) => key !== undefined]"
                      @update="type = $event"
                    />
                  </v-col>
                  <v-col class="ma-0 pa-0" :cols="12" :sm="6" :md="2">
                    <LanguageForm
                      v-model:language="language as LanguageKeys"
                      :rules="[(key: unknown) => key !== undefined]"
                    />
                  </v-col>
                  <v-col class="ma-0 pa-0" :cols="12" :md="6">
                    <v-text-field
                      v-model="tag"
                      variant="outlined"
                      :label="$t('uploadPage.tag.label')"
                      :rules="[(_tag: string | undefined) => !!_tag]"
                      counter
                      maxlength="255"
                    >
                      <v-tooltip
                        :text="$t('uploadPage.tag.tooltip')"
                        location="top"
                        activator="parent"
                      />
                    </v-text-field>
                  </v-col>
                </v-row>
                <LectureSelection
                  v-model="lectureIds"
                  variant="outlined"
                  create-unvalidated
                  autofocus
                  :rules="[(_: unknown) => lectureIds.length > 0]"
                  @update:lectures="selectedLecture = ($event ?? [])[0]"
                />
                <ExaminerSelection
                  v-model="examinerIds"
                  variant="outlined"
                  create-unvalidated
                  autofocus
                  :rules="[(_: unknown) => examinerIds.length > 0]"
                  @update:examiners="selectedExaminer = ($event ?? [])[0]"
                />
                <FileUploadArea
                  :rules="[(_file: File | undefined) => !!_file]"
                  :accepted-mimes="['application/pdf']"
                  @update:upload="file = $event"
                />
              </v-form>
            </v-stepper-window-item>
            <ProtocolUploadMetadata
              :type="type"
              :manual-validity-listener="
                (checker) => (manualValidityChecker = checker)
              "
              :data="{
                course_list: {
                  course: selectedLecture,
                  instructor: selectedExaminer,
                  year: date.year,
                },
              }"
              @update:show-missing-section="(show) => (showMissing = show)"
              @update:section-is-valid="
                (group, valid) =>
                  (uploadSteps[uploadStepIndex[group]].valid.value = valid)
              "
              @update:model-value="metadataInputs = $event"
            />
            <v-stepper-window-item value="validateProtocol">
              <p class="text-body-1">{{ $t("uploadPage.previewText") }}</p>
              <div class="d-flex flex-column justify-center w-100 mt-4">
                <Suspense>
                  <FilePreview :file="preview" :loading="generatingPreview" />
                </Suspense>
              </div>
            </v-stepper-window-item>
          </v-stepper-window>
          <v-stepper-actions
            color="primary"
            :next-text="t('protocolUpload.nextStep')"
            :prev-text="t('protocolUpload.previousStep')"
          >
            <template #prev>
              <v-btn
                variant="tonal"
                :text="t('protocolUpload.previousStep')"
                @click="prev()"
              >
              </v-btn>
            </template>
            <template #next>
              <v-btn
                variant="flat"
                :text="nextLabel"
                :disabled="isDisabled"
                :loading="isUploading"
                @click="() => handleNext(next)"
              />
              <!-- <v-btn
                v-else-if="

                "
                id="preview-next"
                variant="flat"
                :text=""
                :disabled="!isValid"
                @click="next()"
              />
              <v-btn
                v-else
                id="normal-next"
                variant="flat"
                color="primary"
                :disabled="
                  // This is a bug with vue if
                  // Temp fix: negated condition for the disabled such that vue does not optimize the disabled prop
                  (currentStep.startsWith('examInformation') && !showMissing) ||
                  currentStep.startsWith('other')
                "
                :text=""
                @click="next()"
              /> -->
            </template>
          </v-stepper-actions>
        </template>
      </v-stepper>
      <v-row> </v-row>
    </v-card>
  </v-row>
</template>
<script setup lang="ts">
import { graphql } from "@/model/generated";
import {
  DocumentType,
  type MetadataInput,
  type Scalars,
} from "@/model/generated/graphql";
import { currentSemester } from "@/utils/Semester";
import { useMutation } from "@vue/apollo-composable";
import { DateTime } from "luxon";
import { computed, ref, type Ref } from "vue";
import SemesterForm from "@/components/form/SemesterForm.vue";
import DateForm from "@/components/form/DateForm.vue";
import LectureSelection from "@/components/form/LectureSelection.vue";
import ExaminerSelection from "@/components/form/ExaminerSelection.vue";
import ProtocolUploadMetadata from "./ProtocolUploadMetadata.vue";
import DocumentTypeSelect from "../form/DocumentTypeSelect.vue";
import { useMutationResult } from "@/utils/ResultWrapper";
import { useToasts } from "@/stores/toasts";
import {
  mdiAccountSchoolOutline,
  mdiDeskLamp,
  mdiFile,
  mdiForumOutline,
  mdiHumanMaleBoardPoll,
  mdiInformation,
  mdiPencilOutline,
  mdiPuzzleMinusOutline,
} from "@mdi/js";
import { useI18n } from "vue-i18n";
import FileUploadArea from "../form/FileUploadArea.vue";
import { useDisplay } from "vuetify";
import { watch } from "vue";
import FilePreview from "../FilePreview.vue";
import ProtocolUploadLanding from "./ProtocolUploadLanding.vue";
import LanguageForm from "../form/LanguageForm.vue";
import { toAPILanguageCode, type LanguageKeys } from "@/utils/Locale";

const TAG = "ProtocolUpload";

interface FormStep {
  name: string;
  icon: string;
  visible?: Ref<boolean>;
  valid: Ref<boolean | null>;
}

const { mobile } = useDisplay();
const { t, locale } = useI18n();
const tag = ref();
const date = ref<DateTime<boolean>>(DateTime.now());
const examinerIds = ref([]);
const lectureIds = ref([]);
const semester = ref(currentSemester());
const type = ref<DocumentType>(DocumentType.OralExam);
const language = ref<Scalars["Language"]["input"]>(locale.value);
const file = ref<File>();

const metadataInputs = ref<Map<string, MetadataInput>>();

const currentStep = ref("landingPage");
const lastStep = ref("");
const seenSteps = ref<{ [key: string]: string }>({});
const showMissing = ref(false);
const manualValidityChecker = ref<(group: string) => void>(() => {});

const selectedExaminer = ref();
const selectedLecture = ref();

const uploadSteps = computed<FormStep[]>(() => {
  switch (type.value) {
    case DocumentType.OralExam:
      return [
        { name: "landingPage", icon: mdiInformation, valid: ref(true) },
        { name: "examType", icon: mdiPencilOutline, valid: ref(true) },
        {
          name: "personalOralExam",
          icon: mdiAccountSchoolOutline,
          valid: ref(true),
        },
        {
          name: "courseInformationOralExam",
          icon: mdiHumanMaleBoardPoll,
          valid: ref(true),
        },
        { name: "preparationOralExam", icon: mdiDeskLamp, valid: ref(true) },
        {
          name: "examInformationOralExam",
          icon: mdiForumOutline,
          valid: ref(true),
        },
        {
          name: "other",
          icon: mdiPuzzleMinusOutline,
          valid: ref(true),
          visible: showMissing,
        },
        { name: "validateProtocol", icon: mdiFile, valid: ref(true) },
      ];
    case DocumentType.OralReexam:
      return [
        { name: "landingPage", icon: mdiInformation, valid: ref(true) },
        { name: "examType", icon: mdiPencilOutline, valid: ref(true) },
        {
          name: "personalOralReExam",
          icon: mdiAccountSchoolOutline,
          valid: ref(true),
        },
        {
          name: "courseInformationOralReExam",
          icon: mdiHumanMaleBoardPoll,
          valid: ref(true),
        },
        {
          name: "preparationOralReExam",
          icon: mdiDeskLamp,
          valid: ref(true),
        },
        {
          name: "examInformationOralReExam",
          icon: mdiForumOutline,
          valid: ref(true),
        },
        {
          name: "other",
          icon: mdiPuzzleMinusOutline,
          valid: ref(true),
          visible: ref(false),
        },
        { name: "validateProtocol", icon: mdiFile, valid: ref(true) },
      ];
    case DocumentType.WrittenTranscript:
      return [
        { name: "landingPage", icon: mdiInformation, valid: ref(true) },
        { name: "examType", icon: mdiPencilOutline, valid: ref(true) },
        {
          name: "other",
          icon: mdiPuzzleMinusOutline,
          valid: ref(true),
          visible: showMissing,
        },
        { name: "validateProtocol", icon: mdiFile, valid: ref(true) },
      ];
    case DocumentType.WrittenExam:
      return [];
    case DocumentType.WrittenMock:
      return [];
    default:
      return [];
  }
});

seenSteps.value[uploadSteps.value[0].name] = uploadSteps.value[0].name;

const uploadStepIndex = computed<{ [index: string]: number }>(() => {
  const entries = Object.entries(uploadSteps.value);
  return Object.fromEntries(
    entries.map(([_, group], index) => [group.name, index]),
  );
});
const isValid = computed(() =>
  uploadSteps.value.reduce(
    (acc, { valid }) => acc && valid.value === true,
    true,
  ),
);

const { t: $t } = useI18n();
const nextLabel = computed(() => {
  if (currentStep.value === "validateProtocol") {
    return $t("protocolUpload.submit");
  } else if (
    (currentStep.value.startsWith("examInformation") && !showMissing.value) ||
    currentStep.value.startsWith("other")
  ) {
    return $t("protocolUpload.nextStep");
  } else {
    return $t("protocolUpload.nextStep");
  }
});
const handleNext = (next: () => void) => {
  if (currentStep.value === "validateProtocol") {
    submit();
  } else if (
    (currentStep.value.startsWith("examInformation") && !showMissing.value) ||
    currentStep.value.startsWith("other")
  ) {
    next();
  } else {
    next();
  }
};

const isDisabled = computed(() => {
  if (
    currentStep.value === "validateProtocol" ||
    (currentStep.value.startsWith("examInformation") && !showMissing.value) ||
    currentStep.value.startsWith("other") ||
    currentStep.value === "examType"
  ) {
    return !isValid.value;
  } else {
    return (
      (currentStep.value.startsWith("examInformation") && !showMissing.value) ||
      currentStep.value.startsWith("other")
    );
  }
});

const uploadMutation = useMutation(
  graphql(`
    mutation uploadProtocol(
      $tag: String!
      $data: RestrictedDocumentInput!
      $file: Upload!
    ) {
      createUploadForTag(tag: $tag, data: $data, file: $file) {
        __typename
        ... on DocumentUpload {
          id
          rewardAvailable
          tag
        }
        ... on InvalidIdError {
          msg
          errorCode
        }
        ... on FileTooLargeError {
          errorCode
          msg
        }
        ... on StringTooLargeError {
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
useMutationResult(uploadMutation, (data) => {
  const resultData = data.createUploadForTag;

  if (resultData.__typename === "DocumentUpload") {
    info(
      TAG,
      `Successfully uploaded protocol for ${resultData.tag ?? resultData.id}`,
    ).then(() => debug(TAG, `Mutation result`, resultData));
    useToasts().success("success");
  } else {
    error(TAG, `Failed to upload protocol for ${tag.value}`, resultData);
    useToasts().error(resultData.errorCode + " - " + resultData.msg);
  }
});
const isUploading = uploadMutation.loading;

const submit = () => {
  const data = {
    tag: tag.value,
    file: file.value,
    data: {
      date: date.value.toISODate()!,
      examinerIds: examinerIds.value,
      lectureIds: lectureIds.value,
      semester: semester.value,
      type: type.value,
      language: toAPILanguageCode(language.value as LanguageKeys),
      metadata: Array.from(metadataInputs.value?.entries() ?? []).map(
        ([key, value]) => ({ key, value }),
      ),
    },
  };
  info(TAG, `Attempting to upload protocol for ${tag.value}`, data);
  uploadMutation.mutate(data);
};

// Upload the metadata to generate a preview if switched to the last page
const preview = ref<string>();

const previewMutation = useMutation(
  graphql(`
    mutation createPreview($data: RestrictedDocumentInput!, $file: Upload!) {
      createPreview(data: $data, file: $file) {
        __typename
        ... on Preview {
          file
        }
        ... on InvalidIdError {
          msg
          errorCode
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
useMutationResult(previewMutation, (data) => {
  const resultData = data.createPreview;

  if (resultData.__typename === "Preview") {
    info(TAG, `Successfully created preview for ${tag.value}`).then(() =>
      debug(TAG, `Mutation result`, resultData),
    );
    preview.value = resultData.file;
  } else {
    error(TAG, `Failed to create preview for ${tag.value}`, resultData);
    useToasts().error(resultData.errorCode + " - " + resultData.msg);
  }
});
const generatingPreview = previewMutation.loading;

watch(currentStep, async () => {
  if (currentStep.value == "validateProtocol") {
    const data = {
      file: file.value,
      data: {
        date: date.value.toISODate()!,
        examinerIds: examinerIds.value,
        lectureIds: lectureIds.value,
        semester: semester.value,
        type: type.value,
        language: toAPILanguageCode(language.value as LanguageKeys),
        metadata: Array.from(metadataInputs.value?.entries() ?? []).map(
          ([key, value]) => ({ key, value }),
        ),
      },
    };
    info(TAG, `Attempting to upload protocol for ${tag.value}`, data);
    previewMutation.mutate(data);
  }
});
</script>
<style scoped>
.pdf {
  margin: auto;
  width: 100%;
  aspect-ratio: 1 / 1.4143;
}
</style>
