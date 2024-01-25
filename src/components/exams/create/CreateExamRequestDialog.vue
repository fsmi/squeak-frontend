<template>
  <v-dialog max-width="800">
    <template #activator="{ props: _props }">
      <slot name="activator" :props="_props" />
    </template>
    <template #default="{ isActive }">
      <v-card :title="$t('examAdministration.createExamRequestTitle')">
        <v-card-text>
          <v-form>
            <v-container>
              <v-row>
                <v-col sm="6" md="4" cols="12">
                  <DateForm
                    :label="date"
                    type="date"
                    :date="model.date.value"
                    pickable
                    variant="outlined"
                    @update="model.date.value = $event"
                  />
                </v-col>
                <v-col sm="6" md="4" cols="12">
                  <SemesterForm
                    :semester="model.semester.value"
                    variant="outlined"
                    @update="model.semester.value = $event"
                  />
                </v-col>
                <v-col sm="12" md="4" cols="12">
                  <DocumentTypeSelect
                    :type="model.type.value"
                    variant="outlibed"
                    @update="model.type.value = $event"
                  />
                </v-col>
                <v-col cols="12">
                  <LectureSelection
                    v-model="model.lectureIds.value"
                    :lectures="lectures"
                    variant="outlined"
                  />
                </v-col>
                <v-col cols="12">
                  <ExaminerSelection
                    v-model="model.examinerIds.value"
                    :examiners="examiners"
                    variant="outlined"
                  />
                </v-col>
                <v-col cols="12">
                  <RequestStateForm
                    v-model="model.state.value"
                    :multiple="false"
                    variant="outlined"
                  />
                </v-col>
                <template
                  v-if="
                    [
                      RequestState.Requested,
                      RequestState.Todo,
                      RequestState.Done,
                    ].includes(model.state.value)
                  "
                >
                  <v-col cols="6">
                    <CheckboxForm
                      v-model="model.downloadable.value"
                      :label="$t(`examAdministration.downloadable.label`)"
                      :tooltip="$t(`examAdministration.downloadable.tooltip`)"
                      @update="model.downloadable.value = $event"
                    />
                  </v-col>
                  <v-col cols="6">
                    <CheckboxForm
                      :checked="docPublicDisabled && model.public.value"
                      :label="$t(`examAdministration.public.label`)"
                      :tooltip="
                        $t(
                          docPublicDisabled
                            ? `examAdministration.public.disabled`
                            : `examAdministration.public.tooltip`,
                        )
                      "
                      :disabled="docPublicDisabled"
                      @update="model.public.value = $event"
                    />
                  </v-col>
                  <v-col sm="6" cols="12">
                    <DocumentRatingSelect
                      :rating="Rating.Neutral"
                      variant="outlined"
                      @update="model.rating.value = $event"
                    />
                  </v-col>
                  <v-col sm="6" cols="12">
                    <FileUpload
                      :tooltip="$t(`examAdministration.fileUpload.tooltip`)"
                      @upload="model.file.value = $event"
                    />
                  </v-col>
                  <v-col cols="12">
                    <CommentForm
                      :label="$t(`examAdministration.internalComment.label`)"
                      :tooltip="
                        $t(`examAdministration.internalComment.tooltip`)
                      "
                      :comment="model.internalComment.value"
                      @update="model.internalComment.value = $event"
                    />
                  </v-col>
                  <v-col cols="12">
                    <CommentForm
                      :label="$t(`examAdministration.publicComment.label`)"
                      :tooltip="$t(`examAdministration.publicComment.tooltip`)"
                      :comment="model.publicComment.value"
                      @update="model.publicComment.value = $event"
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
            @click="
              async () => {
                $requests
                  .create(model.state.value, {
                    date: model.date.value.toISODate()!!,
                    downloadable: model.downloadable.value,
                    publicComment: model.publicComment.value,
                    internalComment: model.internalComment.value,
                    examinerIds: model.examinerIds.value,
                    lectureIds: model.lectureIds.value,
                    public: model.public.value,
                    rating: model.rating.value,
                    semester: model.semester.value,
                    type: model.type.value,
                    writtenExamData:
                      model.type.value !== DocumentType.WrittenExam
                        ? undefined
                        : {
                            solutionType:
                              model.writtenExamData.solutionType.value,
                          },
                  })
                  .then((request) => {
                    if (!!request && !!model.file.value) {
                      $requests.uploadDocument(request, model.file.value);
                    }
                  });
                isActive.value = false;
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
  type Examiner,
  DocumentType,
  SolutionType,
  RequestState,
} from "@/model/generated/graphql";
import LectureSelection from "@/components/form/LectureSelection.vue";
import { ref } from "vue";
import ExaminerSelection from "@/components/form/ExaminerSelection.vue";
import { useLectures, type LecturePart } from "@/stores/lectures";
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

const props = defineProps<
  Partial<DocumentInput> & {
    examiners: Examiner[];
    lectures: LecturePart[];
  }
>();
const model = {
  date: ref<DateTime>(
    props.date ? DateTime.fromISO(props.date) : DateTime.now(),
  ),
  downloadable: ref(props.downloadable ?? false),
  file: ref<File>(),
  examinerIds: ref(props.examinerIds ?? []),
  internalComment: ref(props.internalComment),
  lectureIds: ref(props.lectureIds ?? []),
  public: ref(props.public ?? false),
  publicComment: ref(props.publicComment),
  rating: ref(props.rating ?? Rating.Neutral),
  semester: ref<Semester>((props.semester as Semester) ?? currentSemester()),
  type: ref(props.type ?? DocumentType.WrittenExam),
  writtenExamData: {
    solutionType: ref(props.writtenExamData?.solutionType ?? SolutionType.None),
  },
  state: ref(RequestState.New),
};

const $examiners = useExaminers();
const $lectures = useLectures();
const $requests = useExamRequests();
const docPublicDisabled = computed(
  () =>
    model.state.value === RequestState.Done ||
    !model.file.value ||
    !$examiners.hasValidated(model.examinerIds.value) ||
    !$lectures.hasValidated(model.lectureIds.value),
);
</script>
