<template>
  <v-data-table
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
      },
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
        :examiner-ids="getCombinedIds(item.document.examiners)"
        :lecture-ids="getCombinedIds(item.document.lectures)"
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
          <ExamRequestDetail :request="item" />
        </td>
      </tr>
    </template>
  </v-data-table>
</template>
<script setup lang="ts">
import type { ExamRequestPart } from "@/stores/examRequests";
import {
  getCombinedIds,
  getCombinedNameString,
} from "@/utils/DataParsingService";
import CreateExamRequestDialog from "./CreateExamRequestDialog.vue";
import { useExaminers } from "@/stores/examiners";
import { storeToRefs } from "pinia";
import { useLectures } from "@/stores/lectures";
import { mdiPlus } from "@mdi/js";
import ExamRequestDetail from "../edit/ExamRequestDetail.vue";

defineProps<{
  examRequests: ExamRequestPart[];
}>();

const examiners = storeToRefs(useExaminers()).data;
const lectures = storeToRefs(useLectures()).data;
</script>
