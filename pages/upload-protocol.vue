<template>
  <v-container class="ma-0 v-row align-center justify-center" fluid>
    <v-snackbar
      v-model="showErrorAlert"
      multi-line
      variant="elevated"
      location="top"
      color="error"
    >
      <h3>{{ $t("uploadProtocol.unknownErrorMessage") }}</h3>
      <br />
      {{ errorAlertMessage }}
      <template #actions>
        <v-btn variant="plain" :icon="mdiClose" @click="clearErrorAlert" />
      </template>
    </v-snackbar>
    <v-card class="v-col-11 ma-2 pa-2 rounded-lg" elevation="5" max-width="750">
      <v-card-title class="text-center text-wrap text-primary ma-2">
        {{ $t("uploadProtocol.uploadProtocolFormHeader") }}
      </v-card-title>
      <v-form ref="form" v-model="uploadValid" @submit.prevent="uploadProtocol">
        <v-row justify="center">
          <v-col cols="10" style="max-width: 700px">
            <v-select
              v-model="selectedExamType"
              :label="$t('uploadProtocol.inputFields.examType')"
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
              :label="$t('uploadProtocol.inputFields.lectures')"
              :items="lectures"
              item-title="name"
              item-value="id"
              variant="outlined"
              :rules="[validateLectures]"
              return-object
              :search="lectureAutocomplete"
            >
              <template #no-data>
                <v-list-item
                  block
                  class="bg-primary mx-1 rounded"
                  :prepend-icon="mdiPlus"
                  @click="openNewLecture()"
                  >{{ lectureAutocomplete.search }}</v-list-item
                >
              </template>
              <template #prepend-inner>
                <NewLecture v-model="newLectureDialogOpen" @new-lecture="createUnvalidatedLecture" />
              </template>
            </v-autocomplete>
            <v-autocomplete
              ref="examinerAutocomplete"
              v-model="selectedExaminers"
              chips
              closable-chips
              multiple
              :label="$t('uploadProtocol.inputFields.examiners')"
              :items="examiners"
              item-title="name"
              item-value="id"
              variant="outlined"
              :rules="[validateExaminers]"
              :search="examinerAutocomplete"
              return-object
            >
              <template #no-data>
                <v-list-item
                  block
                  class="bg-primary mx-1 rounded"
                  :prepend-icon="mdiPlus"
                  @click="openNewExaminer()"
                  >{{ examinerAutocomplete.search }}</v-list-item
                >
              </template>
              <template #prepend-inner>
              <NewExaminer
                  v-model="newExaminerDialogOpen"
                  :initial-name="examinerAutocomplete?.search"
                  @new-examiner="(examiner: TemporaryExaminer) => createUnvalidatedExaminer(examiner)"
              />
              </template>
            </v-autocomplete>
            <v-select
              v-model="semester"
              :label="$t('uploadProtocol.inputFields.semester')"
              variant="outlined"
              :items="semesters"
              :rules="[validateSemester]"
            />
            <v-text-field
              v-model="examDate"
              :label="$t('uploadProtocol.inputFields.examDate')"
              type="date"
              variant="outlined"
              :rules="[validateExamDate]"
            />
            <v-text-field
              v-model="depositIdentifier"
              :label="$t('uploadProtocol.inputFields.depositIdentifier')"
              variant="outlined"
              :rules="[validateDepositIdentifier]"
            />
            <v-file-input
              v-model="uploadFile"
              :label="$t('uploadProtocol.inputFields.upload')"
              variant="outlined"
              :rules="[validateUploadFile]"
            />
            <v-checkbox
              v-model="agreeToTerms"
              inline
              :label="$t('uploadProtocol.inputFields.agreeToTerms')"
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
          >
            {{ $t("uploadProtocol.submit") }}
          </v-btn>
        </v-card-item>
      </v-form>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { mdiClose, mdiFileSendOutline, mdiPlus } from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { Ref, computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { VForm } from "vuetify/components";
import NewExaminer from "~/components/uploadProtocol/NewExaminer.vue";
import NewLecture from "~/components/uploadProtocol/NewLecture.vue";
import { graphql } from "~/model/generated";
import { DocumentType } from "~/model/generated/graphql";
import { TagSearchOption, TagData, SearchOptionType, getTagsFromData } from "~/services/tagService";
import { DocumentTypeToLocalizationId } from "~/utils/DocumentType";
import { semesters } from "~/utils/Semesters";

export interface TemporaryExaminer {
  name: string;
  prename: string;
  facultyId: string;
}

export interface TemporaryLecture {
  name: string;
  facultyId: string;
}

const { t } = useI18n();
const localePath = useLocalePath();
const { $toast } = useNuxtApp();

const lectureAutocomplete = ref("")
const examinerAutocomplete = ref("")

const examTypes = Object.values(DocumentType).map((examType) => ({
  type: examType,
  name: t(DocumentTypeToLocalizationId[examType]),
}));

//Get up-to-date examiner and lecture tags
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
const tags = computed(() =>
  result.value ? getTagsFromData(result.value as TagData) : []
);

const temporaryExaminers: Ref<TagSearchOption[]> = ref([]);
const examiners: Ref<TagSearchOption[]> = computed(() =>
  temporaryExaminers.value.concat(
    tags.value.filter((e) => e.type === SearchOptionType.Examiner)
  )
);

const temporaryLectures: Ref<TagSearchOption[]> = ref([]);
const lectures: Ref<TagSearchOption[]> = computed(() =>
  temporaryLectures.value.concat(
    tags.value.filter((e) => e.type === SearchOptionType.Lecture)
  )
);

const newExaminerDialogOpen = ref(false);
function openNewExaminer() {
  newExaminerDialogOpen.value = true;
}

const newLectureDialogOpen = ref(false);
function openNewLecture() {
  newLectureDialogOpen.value = true;
}

// error messages
const showErrorAlert: Ref<boolean> = ref(false);
const errorAlertMessage: Ref<string> = ref("");

// reference to the form for validation
const form: Ref<VForm | null> = ref(null);

// form inputs
const selectedExamType: Ref<DocumentType | undefined> = ref(undefined);
const selectedLectures: Ref<(TagSearchOption | TemporaryLecture)[]> = ref([]);
const selectedExaminers: Ref<(TagSearchOption | TemporaryExaminer)[]> = ref([]);
const examDate: Ref<string | undefined> = ref(undefined);
const depositIdentifier: Ref<string | undefined> = ref(undefined);
const semester: Ref<string | undefined> = ref(undefined);
const uploadFile: Ref<File[]> = ref([]);
const agreeToTerms: Ref<boolean> = ref(false);

function createUnvalidatedExaminer(examiner: TemporaryExaminer) {
  selectedExaminers.value.push(examiner);
}
function createUnvalidatedLecture(lecture: TemporaryLecture) {
  selectedLectures.value.push(lecture);
}

function clearErrorAlert() {
  showErrorAlert.value = false;
  errorAlertMessage.value = "";
}

// validation rules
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
function validateLectures(lectures: TagSearchOption[] | undefined): string | boolean {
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
function validateExaminers(
  examiners: (TagSearchOption | TemporaryExaminer)[] | undefined
): string | boolean {
  if (!examiners || examiners.length === 0) {
    return t("uploadProtocol.errorMessages.selectExaminers");
  }
  return true;
}

const uploadValid: Ref<boolean> = ref(false);

async function uploadProtocol() {
  await form.value?.validate();
  if (!uploadValid.value) {
    return;
  }
  const createUploadForTagMutation = graphql(`
    mutation createUploadForTag(
      $tag: String
      $data: RestrictedDocumentInput!
      $file: Upload!
    ) {
      createUploadForTag(tag: $tag, data: $data, file: $file) {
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
  await createUnvalidatedExaminers();

  await createUnvalidatedLectures();
  const { mutate } = useMutation(createUploadForTagMutation);

  // All these values are guaranteed to be defined, because of the form validation. Because some members of the team oppose the use of eslint-disable-next-line, we have to use this workaround.
  await mutate({
    data: {
      date: examDate.value ?? new Date().toISOString(),
      semester: semester.value ?? semesters[0],
      type: selectedExamType.value ?? DocumentType.OralExam,
      lectureIds: selectedLectures.value.map((lecture) => (lecture as TagSearchOption).id),
      examinerIds: selectedExaminers.value.map((examiner) => {
        return (examiner as TagSearchOption).id;
      }),
    },
    tag: depositIdentifier.value ?? "",
    file: uploadFile.value[0] ?? null,
  })
    .then((res) => {
      if (res?.errors) {
        errorAlertMessage.value = res.errors[0].message;
        showErrorAlert.value = true;
      } else {
        $toast.success(t("uploadProtocol.successMessage"));
        navigateTo(localePath("/"));
      }
    })
    .catch((e) => {
      //bad thing happen
      errorAlertMessage.value = e;
      showErrorAlert.value = true;
    });
}
const createUnvalidatedExaminerMutation = graphql(`
  mutation createUnvalidatedExaminer(
    $name: String!
    $prename: String
    $institute: String
  ) {
    createUnvalidatedExaminer(
      name: $name
      prename: $prename
      institute: $institute
    ) {
      ... on Examiner {
        id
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
async function createUnvalidatedExaminers() {
  for (let e of selectedExaminers.value.filter(
    (e) => !("id" in e)
  )) {
    const { mutate } = useMutation(createUnvalidatedExaminerMutation);
    const temporaryExaminer: TemporaryExaminer = e as TemporaryExaminer;
    await mutate({
      name: temporaryExaminer.name,
      prename: temporaryExaminer.prename,
      institute: temporaryExaminer.facultyId,
    })
      .then((res) => {
        if (res?.errors) {
          errorAlertMessage.value = res.errors[0].message;
          showErrorAlert.value = true;
        } else if (
          res &&
          res.data &&
          "id" in res.data.createUnvalidatedExaminer
        ) {
          const newExaminer: TagSearchOption = {
            id: res.data.createUnvalidatedExaminer.id,
            name: temporaryExaminer.name,
            type: SearchOptionType.Examiner,
          };
          selectedExaminers.value = selectedExaminers.value.filter(
            (e) => e !== temporaryExaminer
          );
          selectedExaminers.value.push(newExaminer);
        }
      })
      .catch((e) => {
        //bad thing happen
        errorAlertMessage.value = e;
        showErrorAlert.value = true;
      });
  }
}
const createUnvalidatedLectureMutation = graphql(`
  mutation createUnvalidatedLecture($name: String!, $facultyId: FacultyId!) {
    createUnvalidatedLecture(name: $name, facultyId: $facultyId) {
      ... on Lecture {
        id
      }
      ... on InvalidIdError {
        msg
      }
      ... on GeneralError {
        msg
      }
      ... on StringTooLargeError {
        msg
      }
      ... on Error {
        msg
      }
    }
  }
`);
async function createUnvalidatedLectures() {
  const { mutate } = useMutation(createUnvalidatedLectureMutation);

  for (let e of selectedLectures.value.filter(
    (e) => !("id" in e)
  )) {
    const temporaryLecture: TemporaryLecture = e as TemporaryLecture;
    await mutate({
      name: e.name,
      facultyId: temporaryLecture.facultyId,
    })
      .then((res) => {
        if (res?.errors) {
          errorAlertMessage.value = res.errors[0].message;
          showErrorAlert.value = true;
        } else if (
          res &&
          res.data &&
          "id" in res.data.createUnvalidatedLecture
        ) {
          const newLecture: TagSearchOption = {
            id: res.data.createUnvalidatedLecture.id,
            name: temporaryLecture.name,
            type: SearchOptionType.Lecture,
          };
          selectedLectures.value = selectedLectures.value.filter(
            (e) => e !== temporaryLecture
          );
          selectedLectures.value.push(newLecture);
        }
      })
      .catch((e) => {
        //bad thing happen
        errorAlertMessage.value = e;
        showErrorAlert.value = true;
      });
  }
}
</script>

<style></style>
