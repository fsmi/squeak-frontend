<template>
  <v-form
    v-model="isValid"
    @update:model-value="console.log('valid', $event)"
    @submit.prevent
  >
    <v-container>
      <v-row>
        <v-col>
          <v-text-field
            v-model="tag"
            label="Tag"
            :rules="[(tag: string | undefined) => !!tag]"
          />
        </v-col>
        <v-col>
          <SemesterForm v-model="semester" />
        </v-col>
        <v-col>
          <DateForm :date="date" pickable @update="date = $event" />
        </v-col>
        <v-col>
          <LectureSelection
            v-model="lectureIds"
            :lectures="lectures"
            create-unvalidated
            variant="outlined"
            :rules="[idsValid]"
          />
        </v-col>
        <v-col>
          <ExaminerSelection
            v-model="examinerIds"
            :examiners="examiners"
            create-unvalidated
            variant="outlined"
            :rules="[idsValid]"
          />
        </v-col>
        <v-col>
          <FileUpload
            :rules="[(file: File | undefined) => !!file]"
            @upload="file = $event"
          />
        </v-col>
        <v-col>
          <DocumentTypeSelect
            v-model="type"
            :items="[DocumentType.OralExam, DocumentType.OralReexam]"
            @update="type = $event"
          />
        </v-col>
      </v-row>
      <v-row>
        <ProtocolUploadMetadata
          :type="type"
          @update="metadataInputs = $event"
        />
      </v-row>
    </v-container>
    <v-btn :disabled="!isValid" :loading="isUploading" @click="submit()">
      Submit
    </v-btn>
  </v-form>
</template>
<script setup lang="ts">
import { graphql } from "@/model/generated";
import { DocumentType, type MetadataInput } from "@/model/generated/graphql";
import { currentSemester } from "@/utils/Semester";
import { useMutation } from "@vue/apollo-composable";
import { DateTime } from "luxon";
import { ref } from "vue";
import SemesterForm from "@/components/form/SemesterForm.vue";
import DateForm from "@/components/form/DateForm.vue";
import LectureSelection from "@/components/form/LectureSelection.vue";
import ExaminerSelection from "@/components/form/ExaminerSelection.vue";
import { useExaminers } from "@/stores/examiners";
import { useLectures } from "@/stores/lectures";
import { storeToRefs } from "pinia";
import FileUpload from "@/components/form/FileUpload.vue";
import ProtocolUploadMetadata from "./ProtocolUploadMetadata.vue";
import DocumentTypeSelect from "../form/DocumentTypeSelect.vue";
import { useCatchError } from "@/utils/ResultWrapper";
import { useToasts } from "@/stores/toasts";

const tag = ref();
const date = ref<DateTime<boolean>>(DateTime.now());
const examinerIds = ref([]);
const lectureIds = ref([]);
const semester = ref(currentSemester());
const type = ref<DocumentType>(DocumentType.OralExam);
const file = ref<File>();

const $examiners = useExaminers();
const examiners = storeToRefs($examiners).data;
const $lectures = useLectures();
const lectures = storeToRefs($lectures).data;

const isValid = ref(false);
const metadataInputs = ref<Map<string, MetadataInput>>();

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
