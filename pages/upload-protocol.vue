<template>
  <v-container class="ma-0 v-row align-center justify-center" fluid>
    <v-snackbar
      v-model="showErrorAlert"
      multi-line
      variant="elevated"
      location="top"
      color="error"
    >
      <h3>{{ t("uploadProtocol.unknownErrorMessage") }}</h3>
      <br />
      {{ errorAlertMessage }}
      <template #actions>
        <v-btn variant="plain" :icon="mdiClose" @click="clearErrorAlert" />
      </template>
    </v-snackbar>
    <v-card class="v-col-11 ma-2 pa-2 rounded-lg" elevation="5" max-width="750">
      <v-card-title class="text-center text-wrap text-primary ma-2">
        {{ t("uploadProtocol.uploadProtocolFormHeader") }}
      </v-card-title>
      <v-form v-model="uploadValid" fast-fail @submit.prevent>
        <v-row justify="center">
          <v-col cols="10" style="max-width: 700px">
            <v-select
              v-model="selectedExamType"
              :label="t('uploadProtocol.inputFields.examType')"
              variant="outlined"
              :items="examTypes"
              item-title="name"
              item-value="type"
              :rules="[validateExamType]"
            />
            <v-autocomplete
              v-model="selectedLectures"
              chips
              closable-chips
              multiple
              :label="t('uploadProtocol.inputFields.lectures')"
              :items="lectures"
              item-title="name"
              item-value="id"
              variant="outlined"
              :rules="[validateLectures]"
              return-object
            />
            <v-autocomplete
              v-model="selectedExaminers"
              chips
              closable-chips
              multiple
              :label="t('uploadProtocol.inputFields.examiners')"
              :items="examiners"
              item-title="name"
              item-value="id"
              variant="outlined"
              :rules="[validateExaminers]"
              return-object
            />
            <v-select
              v-model="semester"
              :label="t('uploadProtocol.inputFields.semester')"
              variant="outlined"
              :items="semesters"
              :rules="[validateSemester]"
            />
            <v-text-field
              v-model="examDate"
              :label="t('uploadProtocol.inputFields.examDate')"
              type="date"
              variant="outlined"
              :rules="[validateExamDate]"
            />
            <v-text-field
              v-model="depositIdentifier"
              :label="t('uploadProtocol.inputFields.depositIdentifier')"
              variant="outlined"
              :rules="[validateDepositIdentifier]"
            />
            <v-file-input
              v-model="uploadFile"
              :label="t('uploadProtocol.inputFields.upload')"
              variant="outlined"
              :rules="[validateUploadFile]"
            />
            <v-checkbox
              v-model="agreeToTerms"
              inline
              :label="t('uploadProtocol.inputFields.agreeToTerms')"
              :rules="[validateAgreeToTerms]"
            />
          </v-col>
        </v-row>
        <v-card-item class="ma-6">
          <v-btn
            elevation="3"
            block
            :prepend-icon="mdiFileSendOutline"
            color="primary"
            class="pa-6"
            type="submit"
            @click="uploadProtocol"
          >
            {{ t("uploadProtocol.submit") }}
          </v-btn>
        </v-card-item>
      </v-form>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { mdiClose, mdiFileSendOutline } from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { computed, Ref, ref } from "vue";
import { useI18n } from "vue-i18n";
import { graphql } from "~/model/generated";
import { DocumentType } from "~/model/generated/graphql";
import { getTagsFromData, Tag, TagType } from "~/services/tagService";
import { DocumentTypeToLocalizationId } from "~/utils/DocumentType";
import { semesters } from "~/utils/Semesters";
const t = useI18n().t;

const TagQuery = graphql(`
  query tagDataForUploadProtocol {
    examiners {
      id
      displayName
    }
    lectures {
      id
      displayName
      aliases
    }
  }
`);

const { result } = useQuery(TagQuery);

const uploadFile: Ref<File[]> = ref([]);

const tags = computed(() =>
  result.value ? getTagsFromData(result.value) : []
);

const examTypes = Object.values(DocumentType).map((e) => ({
  type: e,
  name: t(DocumentTypeToLocalizationId[e]),
}));

const examiners: Ref<Tag[]> = computed(() =>
  tags.value.filter((e) => e.type === TagType.Examiner)
);
const lectures: Ref<Tag[]> = computed(() =>
  tags.value.filter((e) => e.type === TagType.Lecture)
);

const selectedExamType: Ref<DocumentType | undefined> = ref(undefined);

const selectedLectures: Ref<Tag[]> = ref([]);

const selectedExaminers: Ref<Tag[]> = ref([]);

const examDate: Ref<string | undefined> = ref(undefined);

const depositIdentifier: Ref<string | undefined> = ref(undefined);

const semester: Ref<string | undefined> = ref(undefined);

const agreeToTerms: Ref<boolean> = ref(false);

const showErrorAlert: Ref<boolean> = ref(false);

const errorAlertMessage: Ref<string> = ref("");

function clearErrorAlert() {
  showErrorAlert.value = false;
  errorAlertMessage.value = "";
}

function validateExamType(
  examType: DocumentType | undefined
): string | boolean {
  if (!examType) {
    return t("uploadProtocol.errorMessages.selectExamType");
  }
  if (
    examType === DocumentType.WrittenExam ||
    examType === DocumentType.WrittenMock
  ) {
    return t("uploadProtocol.errorMessages.examTypeNotPermitted");
  } else {
    return true;
  }
}

function validateLectures(lectures: Tag[] | undefined): string | boolean {
  if (!lectures || lectures.length === 0) {
    return t("uploadProtocol.errorMessages.selectLectures");
  }
  return true;
}

function validateSemester(semester: string | undefined): string | boolean {
  if (!semester) {
    return t("uploadProtocol.errorMessages.selectSemester");
  }
  return true;
}

function validateExamDate(examDate: string | undefined): string | boolean {
  if (!examDate) {
    return t("uploadProtocol.errorMessages.selectExamDate");
  }
  if (new Date(examDate) > new Date()) {
    return t("uploadProtocol.errorMessages.examDateInFuture");
  }
  return true;
}

function validateDepositIdentifier(
  depositIdentifier: string | undefined
): string | boolean {
  if (!depositIdentifier) {
    return t("uploadProtocol.errorMessages.selectDepositIdentifier");
  }
  return true;
}

function validateUploadFile(uploadFile: File[] | undefined): string | boolean {
  if (!uploadFile || uploadFile.length === 0) {
    return t("uploadProtocol.errorMessages.selectUploadFile");
  }
  return true;
}

function validateAgreeToTerms(agreeToTerms: boolean): string | boolean {
  if (!agreeToTerms) {
    return t("uploadProtocol.errorMessages.agreeToTerms");
  }
  return true;
}

function validateExaminers(examiners: Tag[] | undefined): string | boolean {
  if (!examiners || examiners.length === 0) {
    return t("uploadProtocol.errorMessages.selectExaminers");
  }
  return true;
}

const uploadValid: Ref<boolean> = ref(false);

async function uploadProtocol() {
  if (!uploadValid.value) {
    return;
  }
  const createUploadForTagMutation = gql(`
mutation createUploadForTag(
  $tag: String
  $data: RestrictedDocumentInput!
  $file: Upload!
) {
  createUploadForTag(
    tag: $tag
    data: $data
    file: $file
  ) {
    ... on DocumentUpload {
      id
      rewardAvailable
      tag
    }
    ... on InvalidIdError {
      msg
    }
    ... on FileTooLargeError {
      msg
    }
    ... on StringTooLargeError {
      msg
    }
    ... on GeneralError {
      msg
    }
    ... on Error {
      msg
    }
  }
}
`);
  const { mutate } = useMutation(createUploadForTagMutation);

  await mutate({
    data: {
      date: examDate.value!,
      semester: semester.value!,
      type: selectedExamType.value!,
      lectureIds: selectedLectures.value!.map((lecture) => lecture.id),
      examinerIds: selectedExaminers.value!.map((examiner) => examiner.id),
    },
    tag: depositIdentifier.value,
    file: uploadFile.value[0],
  })
    .then((res) => {
      //success
      console.log(res);
      console.log("response");
    })
    .catch((e) => {
      //bad thing happen
      errorAlertMessage.value = e;
      showErrorAlert.value = true;
    });
}
</script>

<style></style>
