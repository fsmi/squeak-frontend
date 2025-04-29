<template>
  <v-form v-model="isValid" @submit.prevent>
    <v-row justify="center" class="pa-4">
      <v-card class="v-col-12 pb-9" max-width="1000">
        <v-stepper
          v-model="currentStep"
          min-height="700"
          alt-labels
          editable
          elevation="0"
          color="primary"
        >
          <template #default="{ next, prev }">
            <v-stepper-header class="elevation-0">
              <template v-for="(step, i) in uploadSteps" :key="step.name">
                <v-stepper-item
                  :value="step.name"
                  :title="t('protocolUpload.steps.' + step.name)"
                >
                  <template #icon>
                    <v-icon
                      v-if="true /*validate current step here*/"
                      :icon="step.icon"
                    />
                    <v-icon
                      v-else
                      color="error"
                      :icon="mdiAlertCircleOutline"
                    />
                  </template>
                </v-stepper-item>
                <v-divider v-if="i < uploadSteps.length - 1" />
              </template>
            </v-stepper-header>
            <v-stepper-window>
              <v-stepper-window-item value="examType">
                <DocumentTypeSelect
                  v-model="type"
                  item-select
                  class="mt-2"
                  :items="[DocumentType.OralExam, DocumentType.OralReexam]"
                  @update="type = $event"
                />
              </v-stepper-window-item>
              <v-stepper-window-item value="metadata">
                <v-row justify="space-between" class="ma-0 ga-2">
                  <SemesterForm
                    density="compact"
                    hide-details
                    v-model="semester"
                    class="px-0 v-col"
                  />
                  <DateForm
                    density="compact"
                    :date="date"
                    pickable
                    class="v-col px-0"
                    @update="date = $event"
                  />
                </v-row>
                <LectureSelection
                  density="compact"
                  variant="outlined"
                  v-model="lectureIds"
                  create-unvalidated
                />
                <ExaminerSelection
                  density="compact"
                  v-model="examinerIds"
                  variant="outlined"
                  create-unvalidated
                />
              </v-stepper-window-item>
              <ProtocolUploadMetadata
                :type="type"
                @update:model-value="metadataInputs = $event"
              />
              <v-stepper-window-item value="upload">
                <v-text-field
                  v-model="tag"
                  variant="outlined"
                  label="Tag"
                  density="compact"
                  :rules="[(_tag: string | undefined) => !!_tag]"
                />
                <FileUpload
                  density="compact"
                  :rules="[(_file: File | undefined) => !!_file]"
                  @upload="file = $event"
                />
              </v-stepper-window-item>
            </v-stepper-window>
            <v-stepper-actions
              color="primary"
              :next-text="t('protocolUpload.nextStep')"
              :prev-text="t('protocolUpload.previousStep')"
            >
              <template #prev>
                <v-btn
                  class="text-none"
                  variant="tonal"
                  :text="t('protocolUpload.previousStep')"
                  @click="prev"
                >
                </v-btn>
              </template>
              <template v-if="currentStep === 'upload'" #next>
                <v-btn
                  class="text-none"
                  variant="flat"
                  :text="t('protocolUpload.submit')"
                  :disabled="!isValid"
                  :loading="isUploading"
                  @click="submit()"
                >
                </v-btn>
              </template>
              <template v-else #next>
                <v-btn
                  class="text-none"
                  :text="t('protocolUpload.nextStep')"
                  @click="next"
                >
                </v-btn>
              </template>
            </v-stepper-actions>
          </template>
        </v-stepper>
        <v-row> </v-row>
      </v-card>
    </v-row>
  </v-form>
</template>
<script setup lang="ts">
import { graphql } from "@/model/generated";
import { DocumentType, type MetadataInput } from "@/model/generated/graphql";
import { currentSemester } from "@/utils/Semester";
import { useMutation } from "@vue/apollo-composable";
import { DateTime } from "luxon";
import { computed, ref } from "vue";
import SemesterForm from "@/components/form/SemesterForm.vue";
import DateForm from "@/components/form/DateForm.vue";
import LectureSelection from "@/components/form/LectureSelection.vue";
import ExaminerSelection from "@/components/form/ExaminerSelection.vue";
import FileUpload from "@/components/form/FileUpload.vue";
import ProtocolUploadMetadata from "./ProtocolUploadMetadata.vue";
import DocumentTypeSelect from "../form/DocumentTypeSelect.vue";
import { useCatchError } from "@/utils/ResultWrapper";
import { useToasts } from "@/stores/toasts";
import {
  mdiAccountSchoolOutline,
  mdiAlertCircleOutline,
  mdiDeskLamp,
  mdiFileUploadOutline,
  mdiForumOutline,
  mdiHumanMaleBoardPoll,
  mdiPencilOutline,
  mdiTextBoxEditOutline,
} from "@mdi/js";
import { useI18n } from "vue-i18n";

interface FormStep {
  name: string;
  icon: string;
}

const { t } = useI18n();
const tag = ref();
const date = ref<DateTime<boolean>>(DateTime.now());
const examinerIds = ref([]);
const lectureIds = ref([]);
const semester = ref(currentSemester());
const type = ref<DocumentType>(DocumentType.OralExam);
const file = ref<File>();

const isValid = ref(false);
const metadataInputs = ref<Map<string, MetadataInput>>();

const currentStep = ref("examType");

const uploadSteps = computed<FormStep[]>(() => {
  switch (type.value) {
    case DocumentType.OralExam:
      return [
        { name: "examType", icon: mdiPencilOutline, valid: ref(true) },
        {
          name: "metadata",
          icon: mdiTextBoxEditOutline,
          valid: ref(true),
        },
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
        { name: "upload", icon: mdiFileUploadOutline, valid: ref(true) },
      ];
    case DocumentType.OralReexam:
      return [
        { name: "examType", icon: mdiPencilOutline, valid: ref(true) },
        {
          name: "metadata",
          icon: mdiTextBoxEditOutline,
          valid: ref(true),
        },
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
        { name: "upload", icon: mdiFileUploadOutline, valid: ref(true) },
      ];
    case DocumentType.WrittenExam:
      return [];
    case DocumentType.WrittenMock:
      return [];
    default:
      return [];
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
const isUploading = uploadMutation.loading;

const submit = async () => {
  const result = await uploadMutation.mutate({
    tag: tag.value,
    file: file.value,
    data: {
      date: date.value.toISODate()!,
      examinerIds: examinerIds.value,
      lectureIds: lectureIds.value,
      semester: semester.value,
      type: type.value,
      metadata: Array.from(metadataInputs.value?.entries() ?? []).map(
        ([key, value]) => ({ key, value }),
      ),
    },
  });
  useCatchError(result, (data) => {
    const resultData = data.createUploadForTag;

    if (resultData.__typename === "DocumentUpload") {
      useToasts().success("success");
    } else {
      useToasts().error(resultData.errorCode + " - " + resultData.msg);
    }
  });
};

const idsValid = (ids: string[] | string | undefined) => {
  if (!ids) {
    return false;
  }
  if (Array.isArray(ids)) {
    return ids.length > 0;
  }
  return true;
};
</script>
