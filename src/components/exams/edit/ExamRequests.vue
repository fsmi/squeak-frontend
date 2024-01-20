<template>
  <v-container class="ma-0 v-row align-center justify-center" fluid>
    <v-row>
      <v-col>
        <v-data-table
          v-model:expanded="expanded"
          show-expand
          :loading="$requests.isQuerying.value"
          :items-per-page="itemsPerPage"
          :items="examRequests"
          :headers="[
            {
              title: $t('examAdministration._headings.#'),
              key: 'index',
              sortable: false,
            },
            {
              title: $t('examAdministration._headings.lectures'),
              key: 'lecture',
              sortable: false,
            },
            {
              title: $t('examAdministration._headings.examiners'),
              key: 'examiner',
              sortable: false,
            },
            {
              title: $t('examAdministration._headings.semester'),
              key: 'semester',
              sortable: false,
            },
            {
              title: $t('examAdministration._headings.state'),
              key: 'state',
              sortable: false,
            },
          ]"
          @update:expanded="
            (event: string[]) => {
              if (event.length > 1) {
                expanded = event.filter((s) => s !== lastExpanded!!.id);
              } else {
                expanded = event;
              }
              lastExpanded = examRequests.find((req) => expanded[0] === req.id);
              $file.preview(lastExpanded?.document.file);
            }
          "
        >
          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #header.data-table-expand="{}">
            <v-menu :close-on-content-click="false">
              <template #activator="{ props }">
                <v-btn v-bind="props" :icon="mdiFilter" variant="flat" />
              </template>
              <v-card min-width="300">
                <v-list>
                  <v-list-item>
                    <SemesterForm
                      label="von"
                      :semester="semesterAfter"
                      clearable
                      @update="
                        semesterAfter = $event;
                        refetch();
                      "
                    />
                  </v-list-item>
                  <v-list-item>
                    <SemesterForm
                      label="bis"
                      :semester="semesterBefore"
                      clearable
                      @update="
                        semesterBefore = $event;
                        refetch();
                      "
                    />
                  </v-list-item>
                  <v-list-item>
                    <v-select
                      v-model="states"
                      :items="Object.values(RequestState)"
                      multiple
                      :placeholder="$t('examAdministration._headings.state')"
                      clearable
                      closable-chips
                      @update:model-value="refetch()"
                    >
                      <template #item="{ props, item }">
                        <v-list-item
                          v-bind="props"
                          :title="$t(`examAdministration._state.${item.raw}`)"
                        />
                      </template>
                      <template #chip="{ item }">
                        <v-chip
                          :text="$t(`examAdministration._state.${item.raw}`)"
                        />
                      </template>
                    </v-select>
                  </v-list-item>
                  <v-list-item>
                    <LectureSelection
                      :lectures="$lectures.data"
                      :ids="ref(lectureIds)"
                      @update:ids="
                        lectureIds = $event!!;
                        refetch();
                      "
                    />
                  </v-list-item>
                  <v-list-item>
                    <ExaminerSelection
                      :examiners="$examiners.data"
                      :ids="ref(examinerIds)"
                      @update:ids="
                        examinerIds = $event!!;
                        refetch();
                      "
                    />
                  </v-list-item>
                </v-list>
              </v-card>
            </v-menu>
          </template>

          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #item.index="{ index }">
            {{ index + 1 }}
          </template>

          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #item.lecture="{ item }">
            {{ getCombinedNameString(item.document.lectures) }}
          </template>

          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #item.examiner="{ item }">
            {{ getCombinedNameString(item.document.examiners) }}
          </template>

          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #item.semester="{ item }">
            {{ item.document.semester }}
          </template>

          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #item.state="{ item }">
            {{ $t(`examAdministration._state.${item.state}`) }}
          </template>

          <template #expanded-row="{ item, columns }">
            <tr>
              <td :colspan="columns.length">
                <ExamRequestDetail
                  :request="item"
                  :lectures="$lectures.data"
                  :examiners="$examiners.data"
                />
              </td>
            </tr>
          </template>
        </v-data-table>
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { getCombinedNameString } from "@/utils/DataParsingService";
import ExamRequestDetail from "./ExamRequestDetail.vue";
import { useExamRequests, type ExamRequestPart } from "@/stores/examRequests";
import { storeToRefs } from "pinia";
import { useExaminers } from "@/stores/examiners";
import { useLectures } from "@/stores/lectures";
import SemesterForm from "@/components/form/SemesterForm.vue";
import {
  RequestState,
  type ExamRequestFilter,
  type Examiner,
  type Lecture,
} from "@/model/generated/graphql";
import ExaminerSelection from "@/components/form/ExaminerSelection.vue";
import LectureSelection from "@/components/form/LectureSelection.vue";
import type { Semester } from "@/utils/Semester";
import { useFilePreview } from "@/stores/filePreview";
import { mdiFilter } from "@mdi/js";

const itemsPerPage = ref(10);

const $requests = useExamRequests();
const examRequests = storeToRefs($requests).data;
const $examiners = useExaminers();
const $lectures = useLectures();
const $file = useFilePreview();

const expanded = ref<string[]>([]);
const lastExpanded = ref<ExamRequestPart>();

const examinerIds = ref<Examiner["id"][]>([]);
const lectureIds = ref<Lecture["id"][]>([]);
const semesterBefore = ref<Semester>();
const semesterAfter = ref<Semester>();
const states = ref<RequestState[]>([]);

const refetch = () => {
  const filters: ExamRequestFilter[] = [];
  if (states.value.length > 0) {
    filters.push({ state: states.value });
  }
  if (semesterAfter.value) {
    filters.push({ document: { semesterAfter: semesterAfter.value } });
  }
  if (semesterBefore.value) {
    filters.push({ document: { semesterBefore: semesterBefore.value } });
  }
  if (examinerIds.value.length > 0) {
    filters.push({ document: { examinerIds: examinerIds.value } });
  }
  if (lectureIds.value.length > 0) {
    filters.push({ document: { lectureIds: lectureIds.value } });
  }
  $requests.refetch({
    count: itemsPerPage.value,
    filters,
  });
};
</script>
<style lang="scss">
/* disable advanced pagination features*/
#document-table .v-data-table-footer__pagination,
#document-table .v-data-table-footer__info {
  display: none;
}
</style>
