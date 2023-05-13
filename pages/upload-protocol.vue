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
      <v-form v-model="uploadValid" fast-fail @submit.prevent>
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
            >
              <template #append>
                <NewLecture @new-lecture="createUnvalidatedLecture" />
              </template>
            </v-autocomplete>
            <v-autocomplete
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
              return-object
            >
              <template #append>
                <NewExaminer @new-examiner="createUnvalidatedExaminer" />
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
            @click="uploadProtocol"
          >
            {{ $t("uploadProtocol.submit") }}
          </v-btn>
        </v-card-item>
      </v-form>
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { mdiClose, mdiFileSendOutline } from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { Ref, computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import NewExaminer from "~/components/uploadProtocol/NewExaminer.vue";
import NewLecture from "~/components/uploadProtocol/NewLecture.vue";
import { graphql } from "~/model/generated";
import { DocumentType } from "~/model/generated/graphql";
import { Tag, TagData, TagType, getTagsFromData } from "~/services/tagService";
import { DocumentTypeToLocalizationId } from "~/utils/DocumentType";
import { semesters } from "~/utils/Semesters";

interface TemporaryExaminer {
  name: string;
  prename: string;
  facultyId: string;
}

interface TemporaryLecture {
  name: string;
  facultyId: string;
}

const { t } = useI18n();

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
  result.value ? getTagsFromData(result.value as TagData) : []
);

const examTypes = Object.values(DocumentType).map((examType) => ({
  type: examType,
  name: t(DocumentTypeToLocalizationId[examType]),
}));

const examiners: Ref<Tag[]> = computed(() =>
  temporaryExaminers.value.concat(
    tags.value.filter((e) => e.type === TagType.Examiner)
  )
);

const temporaryExaminers: Ref<Tag[]> = ref([]);
const temporaryLectures: Ref<Tag[]> = ref([]);

const lectures: Ref<Tag[]> = computed(() =>
  temporaryLectures.value.concat(
    tags.value.filter((e) => e.type === TagType.Lecture)
  )
);

const selectedExamType: Ref<DocumentType | undefined> = ref(undefined);

const selectedLectures: Ref<(Tag | TemporaryLecture)[]> = ref([]);

const selectedExaminers: Ref<(Tag | TemporaryExaminer)[]> = ref([]);

const examDate: Ref<string | undefined> = ref(undefined);

const depositIdentifier: Ref<string | undefined> = ref(undefined);

const semester: Ref<string | undefined> = ref(undefined);

const agreeToTerms: Ref<boolean> = ref(false);

const showErrorAlert: Ref<boolean> = ref(false);

const errorAlertMessage: Ref<string> = ref("");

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

function validateExaminers(
  examiners: (Tag | TemporaryExaminer)[] | undefined
): string | boolean {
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

  await mutate({
    data: {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      date: examDate.value!,
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      semester: semester.value!,
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      type: selectedExamType.value!,
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      lectureIds: selectedLectures.value!.map((lecture) => (lecture as Tag).id),
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      examinerIds: selectedExaminers.value!.map((examiner) => {
        console.log("Parsing to gql");
        console.log(examiner);
        console.log(examiner as Tag);
        return (examiner as Tag).id;
      }),
    },
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    tag: depositIdentifier.value!,
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    file: uploadFile.value![0],
  })
    .then((res) => {
      if (res?.errors) {
        errorAlertMessage.value = res.errors[0].message;
        showErrorAlert.value = true;
      }
      console.log(uploadFile.value[0]);
      console.log(res);
    })
    .catch((e) => {
      //bad thing happen
      console.log(e);
      console.log(uploadFile.value[0]);
      errorAlertMessage.value = e;
      showErrorAlert.value = true;
    });

  async function createUnvalidatedExaminers() {
    await selectedExaminers.value
      .filter((e) => !("id" in e))
      .forEach(
        await (async (e) => {
          const { mutate } = useMutation(createUnvalidatedExaminerMutation);
          const temporaryExaminer: TemporaryExaminer = e as TemporaryExaminer;
          await mutate({
            name: e.name,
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
                const newExaminer: Tag = {
                  id: res.data.createUnvalidatedExaminer.id,
                  name: temporaryExaminer.name,
                  type: TagType.Examiner,
                };
                console.log(newExaminer);
                selectedExaminers.value = selectedExaminers.value.filter(
                  (e) => e !== temporaryExaminer
                );
                selectedExaminers.value.push(newExaminer);
                console.log(selectedExaminers.value);
              }
            })
            .catch((e) => {
              //bad thing happen
              errorAlertMessage.value = e;
              showErrorAlert.value = true;
            });
        })
      );
  }
  async function createUnvalidatedLectures() {
    await selectedLectures.value
      .filter((e) => !("id" in e))
      .forEach(
        await (async (e) => {
          const { mutate } = useMutation(createUnvalidatedLectureMutation);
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
                const newLecture: Tag = {
                  id: res.data.createUnvalidatedLecture.id,
                  name: temporaryLecture.name,
                  type: TagType.Lecture,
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
        })
      );
  }
}
</script>

<style></style>
