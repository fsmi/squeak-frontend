<template>
  <v-container class="ma-0 v-row align-center justify-center" fluid>
    <v-row>
      <v-col>
        <v-data-table
          id="request-table"
          v-model:expanded="expanded"
          v-model:items-per-page="itemsPerPage"
          show-expand
          :loading="$requests.isQuerying"
          :items="examRequests"
          :headers="headers"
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
            <div class="d-flex">
              <CreateExamRequestDialog
                v-if="$auth[Permission.CreateExamRequests]"
              >
                <template #activator="{ props: _props }">
                  <v-btn v-bind="_props" variant="flat" :icon="mdiPlus" />
                </template>
              </CreateExamRequestDialog>
              <v-menu :close-on-content-click="false">
                <template #activator="{ props: _props }">
                  <v-btn v-bind="_props" :icon="mdiFilter" variant="flat" />
                </template>
                <v-card min-width="300">
                  <v-list>
                    <v-list-item>
                      <SemesterForm
                        :semester="semesterAfter"
                        :label="$t('examAdministration._filter.semesterAfter')"
                        clearable
                        hide-details="auto"
                        @update:model-value="
                          semesterAfter = $event;
                          refetch();
                        "
                      />
                    </v-list-item>
                    <v-list-item>
                      <SemesterForm
                        :semester="semesterBefore"
                        :label="$t('examAdministration._filter.semesterBefore')"
                        clearable
                        hide-details="auto"
                        @update:model-value="
                          semesterBefore = $event;
                          refetch();
                        "
                      />
                    </v-list-item>
                    <v-list-item>
                      <RequestStateForm
                        v-model="states"
                        hide-details="auto"
                        @update="refetch"
                      />
                    </v-list-item>
                    <v-list-item>
                      <LectureSelection
                        v-model="lectureIds"
                        :lectures="$lectures.data"
                        hide-details="auto"
                        @update:lectures="refetch"
                      />
                    </v-list-item>
                    <v-list-item>
                      <ExaminerSelection
                        v-model="examinerIds"
                        :examiners="$examiners.data"
                        hide-details="auto"
                        @update:examiners="refetch"
                      />
                    </v-list-item>
                  </v-list>
                </v-card>
              </v-menu>
            </div>
          </template>
          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #item.data-table-expand="colProps">
            <CreateExamRequestDialog
              v-if="$auth[Permission.CreateExamRequests]"
              :examiner-ids="getCombinedIds(colProps.item.document.examiners)"
              :lecture-ids="getCombinedIds(colProps.item.document.lectures)"
              :type="colProps.item.document.type"
            >
              <template #activator="{ props: _props }">
                <v-btn v-bind="_props" :icon="mdiPlus" variant="flat" />
              </template>
            </CreateExamRequestDialog>
            <v-btn
              class="animate"
              variant="flat"
              :icon="mdiChevronDown"
              :class="{ rotate: colProps.isExpanded(colProps.internalItem) }"
              @click="colProps.toggleExpand(colProps.internalItem)"
            />
          </template>

          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #item.index="{ index }">
            {{ index + 1 }}
          </template>

          <template #expanded-row="{ item, columns }">
            <tr>
              <td :colspan="columns.length">
                <ExamRequestDetail :request="item" />
              </td>
            </tr>
          </template>
          <template #bottom>
            <v-data-table-footer>
              <template v-if="$requests.total" #prepend>
                <div>
                  <span style="font-size: 1em">{{
                    $t("documentSelection.totalAvailable")
                  }}</span>
                </div>
                <div>
                  <span class="ps-2 pe-6" style="font-size: 1em">{{
                    $requests.total
                  }}</span>
                </div>
              </template>
            </v-data-table-footer>
          </template>
        </v-data-table>
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { computed, ref } from "vue";
import {
  getCombinedIds,
  getCombinedNameString,
} from "@/utils/DataParsingService";
import ExamRequestDetail from "./ExamRequestDetail.vue";
import { useExamRequests, type ExamRequestPart } from "@/stores/examRequests";
import { initialFilter, initialAmount } from "@/stores/examRequests";
import { storeToRefs } from "pinia";
import { useExaminers } from "@/stores/examiners";
import { useLectures } from "@/stores/lectures";
import SemesterForm from "@/components/form/SemesterForm.vue";
import {
  Permission,
  RequestState,
  type ExamRequestFilter,
  type Examiner,
  type Faculty,
  type Lecture,
} from "@/model/generated/graphql";
import ExaminerSelection from "@/components/form/ExaminerSelection.vue";
import LectureSelection from "@/components/form/LectureSelection.vue";
import type { Semester } from "@/utils/Semester";
import { useFilePreview } from "@/stores/filePreview";
import { mdiChevronDown, mdiFilter, mdiPlus } from "@mdi/js";
import RequestStateForm from "@/components/form/request/RequestStateForm.vue";
import CreateExamRequestDialog from "@/components/exams/CreateExamRequestDialog.vue";
import { RequestStateToLocalizationId } from "@/utils/RequestState";
import { useRoute } from "vue-router";
import { watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAuth } from "@/stores/auth";

const props = defineProps<{ faculty?: Faculty["id"] }>();

const itemsPerPage = ref(10);
watch(itemsPerPage, () => refetch());

const $auth = useAuth();
const $examiners = useExaminers();
const $lectures = useLectures();
const $file = useFilePreview();

const expanded = ref<string[]>([]);
const lastExpanded = ref<ExamRequestPart>();

const $route = useRoute();
const examinerIds = ref<Examiner["id"][]>([]);
const lectureIds = ref<Lecture["id"][]>([]);
const semesterBefore = ref<Semester>($route.query["to"] as Semester);
const semesterAfter = ref<Semester>($route.query["from"] as Semester);
const states = ref<RequestState[]>([]);

const collectFilters = () => {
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
  if (props.faculty) {
    filters.push({ document: { faculty: props.faculty } });
  }
  return filters;
};

initialFilter.value = collectFilters();
initialAmount.value = itemsPerPage.value;
const $requests = useExamRequests();
const examRequests = storeToRefs($requests).data;

const refetch = () => {
  $requests.refetch({
    count: itemsPerPage.value,
    filters: collectFilters(),
  });
};

const { t: $t } = useI18n();
const headers = computed(() => {
  const fields = [
    {
      title: $t("examAdministration._headings.#"),
      key: "index",
      sortable: false,
    },
    {
      title: $t("examAdministration._headings.lectures"),
      key: "lecture",
      sortable: false,
      value: (item: ExamRequestPart) =>
        getCombinedNameString(item.document.lectures),
    },
    {
      title: $t("examAdministration._headings.examiners"),
      key: "examiner",
      sortable: false,
      value: (item: ExamRequestPart) =>
        getCombinedNameString(item.document.examiners),
    },
    {
      title: $t("examAdministration._headings.semester"),
      key: "semester",
      sortable: true,
      value: "document.semester",
    },
    {
      title: $t("examAdministration._headings.state"),
      key: "state",
      sortable: false,
      value: (item: ExamRequestPart) =>
        $t(RequestStateToLocalizationId[item.state]),
    },
  ];

  if ($auth[Permission.AccessUserData]) {
    fields.push({
      title: $t("examAdministration._headings.assignedUser"),
      key: "assignedUser",
      sortable: false,
      value: (item: ExamRequestPart) =>
        item.assignedUser?.displayName ?? " &mdash; ",
    });
  }
  return fields;
});
</script>
<style lang="scss">
/* disable advanced pagination features*/
#request-table .v-data-table-footer__pagination,
#request-table .v-data-table-footer__info {
  display: none;
}
</style>
