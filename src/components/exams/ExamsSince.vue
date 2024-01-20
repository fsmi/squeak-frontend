<template>
        <v-data-table
          v-model:expanded="expanded"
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
            {
              key: 'actions',
              sortable: false,
            }
          ]"
        >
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

          <!-- eslint-disable-next-line vue/valid-v-slot -->
          <template #item.actions="{ item }">
            <CreateExamRequestDialog
              :examiners="examiners"
              :lectures="lectures"
              :examiner-ids="item.document.examiners.map((examiner) => examiner.id)"
              :lecture-ids="item.document.lectures.map((lecture) => lecture.id)"
              :type="item.document.type"
            >
              <template #activator="{ props }">
                <v-btn v-bind="props" :icon="mdiPlus" variant="flat" />
              </template>
            </CreateExamRequestDialog>
          </template>

          <template #expanded-row="{ item, columns }">
            <tr>
              <td :colspan="columns.length">
                <ExamRequestDetail :request="item" :lecture-tags="[]" :examiner-tags="[]" />
              </td>
            </tr>
          </template>

        </v-data-table>
</template>
<script setup lang="ts">
import { useExamRequests } from "@/stores/examRequests";
import { getCombinedNameString } from "@/utils/DataParsingService";
import {semesterComparator, type Semester} from "@/utils/Semester";
import { ref } from "vue";
import { computed } from "vue";
import CreateExamRequestDialog from "./CreateExamRequestDialog.vue";
import { useExaminers } from "@/stores/examiners";
import { storeToRefs } from "pinia";
import { useLectures } from "@/stores/lectures";
import { mdiPlus } from "@mdi/js";

const expanded = ref<string[]>([]);

const props = defineProps<{
  semester: Semester
}>();

const examiners = storeToRefs(useExaminers()).data;
const lectures = storeToRefs(useLectures()).data;

const $examRequests = useExamRequests();
const examRequests = computed(() => $examRequests.data
  .filter(({ document }) => semesterComparator(document.semester, props.semester) > 0)
  .sort(({ document: { semester: a }}, { document: { semester: b } }) => semesterComparator(a,b)))
</script>