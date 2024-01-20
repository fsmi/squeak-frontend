<template>
  <v-container class="ma-0 v-row align-center justify-center" fluid>
    <v-row>
      <v-col sm="12" md="8">
        <v-data-table
          show-expand
          v-model:expanded="expanded"
          @update:expanded="(event: string[]) => {
            if (event.length > 1) {
              expanded = event.filter(s => s !== lastExpanded!!.id)
            } else {
              expanded = event
            }
            lastExpanded = examRequests.find((req) => expanded[0] === req.id)
          }"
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

          <template #expanded-row="{ item, columns }">
            <tr>
              <td :colspan="columns.length">
                <ExamRequestDetail :request="item" :lectures="$lectures.data" :examiners="$examiners.data" />
              </td>
            </tr>
          </template>

        </v-data-table>
      </v-col>
      <v-col class="d-flex" sm="12" md="4">
        <v-card class="w-100">
          <v-card-title class="text-center">
            Preview
          </v-card-title>
          <v-card-text class="w-100 d-flex">
            <suspense v-if="pdfData">
              <object type="application/pdf" :data="pdfData" class="pdf" width="100%" />
            </suspense>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import { getCombinedNameString } from '@/utils/DataParsingService';
import ExamRequestDetail from "./ExamRequestDetail.vue";
import { computedAsync } from "@vueuse/core";
import { getDocumentData } from "@/utils/ViewDocument";
import { useExamRequests, type ExamRequestPart } from "@/stores/examRequests";
import { storeToRefs } from "pinia";
import { useExaminers } from '@/stores/examiners';
import { useLectures } from '@/stores/lectures';

const itemsPerPage = ref(10)

const $requests = useExamRequests();
const examRequests = storeToRefs($requests).data;
const $examiners = useExaminers();
const $lectures = useLectures();

const expanded = ref<string[]>([]);
const lastExpanded = ref<ExamRequestPart>();

const pdfData = computedAsync(() => {
  const file = lastExpanded.value?.document.file;
  console.log("update", file)
  if (file !== undefined && file !== null) {
    return getDocumentData(file)
  } else {
    return undefined
  }
})

// TODO: 
function create() {
  // $requests.create()
}
</script>
<style lang="scss">
.pdf {
  margin: auto;
  width: clamp(400px, 50%, 800px);
  aspect-ratio: 1 / 1.4143;
}
</style>