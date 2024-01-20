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
                    label="date"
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
                    :ids="model.lectureIds"
                    :lectures="lectures"
                    variant="outlined"
                  />
                </v-col>
                <v-col cols="12">
                  <ExaminerSelection
                    :ids="model.examinerIds"
                    :examiners="examiners"
                    variant="outlined"
                  />
                </v-col>
              </v-row>
            </v-container>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-btn
            :text="$t('examAdministration.createExamRequestButton')"
            @click="
              () => {
                useExamRequests().create(RequestState.New, {
                  date: model.date.value.toISODate()!!,
                  downloadable: false,
                  publicComment: null,
                  internalComment: null,
                  examinerIds: model.examinerIds.value,
                  lectureIds: model.lectureIds.value,
                  public: false,
                  rating: Rating.Neutral,
                  semester: model.semester.value,
                  type: model.type.value,
                  writtenExamData:
                    model.type.value !== DocumentType.WrittenExam
                      ? undefined
                      : {
                          solutionType:
                            model.writtenExamData.solutionType.value,
                        },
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
import type { LecturePart } from "@/stores/lectures";
import { currentSemester, type Semester } from "@/utils/Semester";
import { useExamRequests } from "@/stores/examRequests";
import { DateTime } from "luxon";
import DateForm from "@/components/form/DateForm.vue";
import SemesterForm from "@/components/form/SemesterForm.vue";
import DocumentTypeSelect from "@/components/form/DocumentTypeSelect.vue";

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
};
</script>
