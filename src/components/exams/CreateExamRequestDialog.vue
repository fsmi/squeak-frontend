<template>
  <v-dialog max-width="800">
    <template #activator="{ props: _props }">
      <slot name="activator" :props="_props" />
    </template>
    <template #default="{ isActive }">
      <v-card :title="$t('examAdministration.createExamRequestTitle')">
        <v-card-text>
          <v-form ref="$form" v-model="isValid">
            <v-container>
              <v-row>
                <v-col sm="6" cols="12">
                  <DateForm
                    :date="model.date"
                    :label="date"
                    type="date"
                    variant="outlined"
                    hide-details
                    @update:model-value="
                      ($event) => {
                        if ($event) {
                          model.date = $event as DateTime<false>;
                        }
                      }
                    "
                  />
                </v-col>
                <v-col sm="6" cols="12">
                  <SemesterForm
                    :semester="model.semester"
                    variant="outlined"
                    hide-details
                    @update:model-value="model.semester = $event"
                  />
                </v-col>
                <v-col sm="12" md="6" cols="12">
                  <DocumentTypeSelect
                    v-model="model.type"
                    variant="outlined"
                    hide-details
                  />
                </v-col>
                <v-col sm="12" md="6" cols="12">
                  <LanguageForm
                    v-model:languages="model.languages as LanguageKeys[]"
                    variant="outlined"
                    hide-details
                  />
                </v-col>
                <v-col cols="12">
                  <LectureSelection
                    v-model="model.lectureIds"
                    variant="outlined"
                    hide-details
                    :rules="[(value: string) => value.length !== 0]"
                  />
                </v-col>
                <v-col cols="12">
                  <ExaminerSelection
                    v-model="model.examinerIds"
                    variant="outlined"
                    hide-details
                    :rules="[(value: string) => value.length !== 0]"
                  />
                </v-col>
                <v-col cols="12">
                  <RequestStateForm
                    v-model="model.state"
                    :multiple="false"
                    variant="outlined"
                    hide-details
                  />
                </v-col>
                <v-col v-if="$auth[Permission.AccessUserData]" cols="12">
                  <AssignableUser
                    v-model:user="model.assignedUser"
                    :disabled="!$auth[Permission.AssignUsers]"
                    variant="outlined"
                    hide-details
                  />
                </v-col>
                <template
                  v-if="
                    [RequestState.Todo, RequestState.Done].includes(model.state)
                  "
                >
                  <v-col cols="6">
                    <CheckboxForm
                      v-model="model.downloadable"
                      :label="$t(`examAdministration.downloadable.label`)"
                      :tooltip="$t(`examAdministration.downloadable.tooltip`)"
                      hide-details
                    />
                  </v-col>
                  <v-col cols="6">
                    <CheckboxForm
                      :checked="docPublicDisabled && model.public"
                      :label="$t(`examAdministration.public.label`)"
                      :tooltip="
                        $t(
                          docPublicDisabled
                            ? `examAdministration.public.disabled`
                            : `examAdministration.public.tooltip`,
                        )
                      "
                      :disabled="docPublicDisabled"
                      hide-details
                    />
                  </v-col>
                  <v-col sm="6" cols="12">
                    <DocumentRatingSelect
                      :rating="Rating.Neutral"
                      variant="outlined"
                      hide-details
                      @update:model-value="model.rating = $event"
                    />
                  </v-col>
                  <v-col sm="6" cols="12">
                    <FileUpload
                      hide-details
                      :accepted-mimes="['application/pdf']"
                      @update:upload="model.file = $event"
                    />
                  </v-col>
                  <v-col cols="12">
                    <CommentForm
                      v-if="!$auth[Permission.AccessInternalDocumentData]"
                      :label="$t(`examAdministration.internalComment.label`)"
                      :tooltip="
                        $t(`examAdministration.internalComment.tooltip`)
                      "
                      :comment="model.internalComment"
                      hide-details
                      @update:model-value="model.internalComment = $event"
                    />
                  </v-col>
                  <v-col cols="12">
                    <CommentForm
                      :label="$t(`examAdministration.publicComment.label`)"
                      :tooltip="$t(`examAdministration.publicComment.tooltip`)"
                      :comment="model.publicComment"
                      hide-details
                      @update:model-value="model.publicComment = $event"
                    />
                  </v-col>
                </template>
              </v-row>
            </v-container>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-btn
            :text="$t('examAdministration.createExamRequestButton')"
            color="primary"
            variant="flat"
            :disabled="!$auth[Permission.CreateExamRequests]"
            @click="
              async () => {
                if (isValid) {
                  $requests
                    .create(model.state, {
                      date: model.date.toISODate()!,
                      downloadable: model.downloadable,
                      publicComment: model.publicComment ?? null,
                      internalComment: model.internalComment ?? null,
                      examinerIds: model.examinerIds,
                      lectureIds: model.lectureIds,
                      public: model.public,
                      rating: model.rating,
                      semester: model.semester,
                      type: model.type,
                      languages: toAPILanguageCodes(
                        model.languages as LanguageKeys[],
                      ),
                      writtenExamData:
                        model.type !== DocumentType.WrittenExam
                          ? undefined
                          : {
                              solutionType: model.writtenExamData.solutionType,
                            },
                    })
                    .then(async ({ result }) => {
                      const request = await result;
                      if (!!request && !!model.file) {
                        $requests.uploadDocument(request, model.file);
                      }
                      return request;
                    })
                    .then((request) => {
                      if (!!request && !!model.assignedUser) {
                        $requests.assignUser(
                          request?.id,
                          model.assignedUser.identifier,
                        );
                      }
                    })
                    .then(() => resetData());
                  isActive.value = false;
                } else {
                  $form?.validate();
                }
              }
            "
          />
        </v-card-actions>
      </v-card>
    </template>
  </v-dialog>
</template>

<script setup lang="ts">
import {
  Rating,
  type DocumentInput,
  DocumentType,
  SolutionType,
  RequestState,
  type ExamRequest,
  Permission,
} from "@/model/generated/graphql";
import LectureSelection from "@/components/form/LectureSelection.vue";
import { ref } from "vue";
import ExaminerSelection from "@/components/form/ExaminerSelection.vue";
import { useLectures } from "@/stores/lectures";
import { currentSemester, type Semester } from "@/utils/Semester";
import { useExamRequests } from "@/stores/examRequests";
import { DateTime } from "luxon";
import DateForm from "@/components/form/DateForm.vue";
import SemesterForm from "@/components/form/SemesterForm.vue";
import DocumentTypeSelect from "@/components/form/DocumentTypeSelect.vue";
import RequestStateForm from "@/components/form/request/RequestStateForm.vue";
import CheckboxForm from "@/components/form/CheckboxForm.vue";
import { computed } from "vue";
import { useExaminers } from "@/stores/examiners";
import FileUpload from "@/components/form/FileUpload.vue";
import CommentForm from "@/components/form/CommentForm.vue";
import DocumentRatingSelect from "@/components/form/DocumentRatingSelect.vue";
import AssignableUser from "@/components/form/AssignableUser.vue";
import { useI18n } from "vue-i18n";
import LanguageForm from "../form/LanguageForm.vue";
import { toAPILanguageCodes, type LanguageKeys } from "@/utils/Locale";
import { useAuth } from "@/stores/auth";
import type { VForm } from "vuetify/lib/components";

const $auth = useAuth();
const props = defineProps<Partial<DocumentInput>>();
const model = ref({
  date: props.date ? DateTime.fromISO(props.date) : DateTime.now(),
  downloadable: props.downloadable ?? false,
  file: undefined as File | undefined,
  examinerIds: props.examinerIds ?? [],
  internalComment: props.internalComment,
  lectureIds: props.lectureIds ?? [],
  public: props.public ?? false,
  publicComment: props.publicComment,
  rating: props.rating ?? Rating.Neutral,
  semester: (props.semester as Semester) ?? currentSemester(),
  type: props.type ?? DocumentType.WrittenExam,
  languages: props.languages ?? [useI18n().locale.value],
  writtenExamData: {
    solutionType: props.writtenExamData?.solutionType ?? SolutionType.None,
  },
  state: RequestState.New,
  assignedUser: undefined as ExamRequest["assignedUser"],
});

const $examiners = useExaminers();
const $lectures = useLectures();
const $requests = useExamRequests();
const docPublicDisabled = computed(
  () =>
    model.value.state === RequestState.Done ||
    !model.value.file ||
    !$examiners.allValidated(model.value.examinerIds) ||
    !$lectures.allValidated(model.value.lectureIds),
);

const isValid = ref<boolean>(false);
const $form = ref<InstanceType<typeof VForm> | null>(null);

const resetData = () => {
  model.value.date = props.date ? DateTime.fromISO(props.date) : DateTime.now();
  model.value.downloadable = props.downloadable ?? false;
  model.value.file = undefined as File | undefined;
  model.value.examinerIds = props.examinerIds ?? [];
  model.value.internalComment = props.internalComment;
  model.value.lectureIds = props.lectureIds ?? [];
  model.value.public = props.public ?? false;
  model.value.publicComment = props.publicComment;
  model.value.rating = props.rating ?? Rating.Neutral;
  model.value.semester = (props.semester as Semester) ?? currentSemester();
  model.value.type = props.type ?? DocumentType.WrittenExam;
  model.value.languages = props.languages ?? [useI18n().locale.value];
  model.value.writtenExamData = {
    solutionType: props.writtenExamData?.solutionType ?? SolutionType.None,
  };
  model.value.state = RequestState.New;
  model.value.assignedUser = undefined as ExamRequest["assignedUser"];
};
</script>
