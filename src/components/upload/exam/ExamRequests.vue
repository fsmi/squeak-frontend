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
              title: '#',
              key: 'index',
              sortable: false,
            },
            {
              title: 'lecture',
              key: 'lecture',
              sortable: false,
            },
            {
              title: 'examiner',
              key: 'examiner',
              sortable: false,
            },
            {
              title: 'semester',
              key: 'semester',
              sortable: false,
            },
            {
              title: 'state',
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
            {{ item.state }}
          </template>

          <template #expanded-row="{ item, columns }">
            <tr>
              <td :colspan="columns.length">
                <ExamRequestDetail :request="item" :lecture-tags="[]" :examiner-tags="[]" />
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
import { graphql } from "@/model/generated/gql";
import { computed } from 'vue';
import { ref } from 'vue';
import { getCombinedNameString } from '@/utils/DataParsingService';
import { useMutation, useQuery } from "@vue/apollo-composable";
import { RequestState, DocumentType, Rating, SolutionType, type ExamRequest } from "@/model/generated/graphql";
import ExamRequestDetail from "./ExamRequestDetail.vue";
import type { DeepPick } from "@/utils/DeepPick";
import { computedAsync } from "@vueuse/core";
import { getDocumentData } from "@/utils/ViewDocument";
import { watch } from "vue";

const itemsPerPage = ref(10)

const requestsQuery = useQuery(graphql(`
query getExamRequests($filters: [ExamRequestFilter!]!, $cursor: Cursor, $count: Int) {
  examRequests(filters: $filters, cursor: $cursor, count: $count) {
    cursor
    totalAvailable
    results {
      id
      state
      created
      document {
        id
        semester
        downloadable
        date
        type
        faculty {
          id
          displayName
        }
        lectures {
          id
          displayName
        }
        examiners {
          id
          displayName
        }
        file
        originalFile
      }
    }
  }
}
`), {
  filters: [],
  cursor: undefined,
  count: 10
})
const examRequests = computed<ExamRequestPart[]>(() => requestsQuery.result.value?.examRequests.results!!);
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
watch(lastExpanded, () => { console.log("other", lastExpanded)})

const createExamRequest = useMutation(graphql(`
mutation createExamRequest($state: RequestState!, $data: DocumentInput!) {
  createExamRequest(state: $state, data: $data) {
    __typename
    ... on ExamRequest {
      id
      state
      created
    }
  }
}
`))

function create() {
  createExamRequest.mutate({
  "state": RequestState.New,
  "data": {
    "date": "2024-01-08",
    "semester": "WS2023",
    "type": DocumentType.WrittenExam,
    "public": false,
    "downloadable": true,
    "rating": Rating.Neutral,
    "lectureIds": ["f6974497-ef7c-4da6-85ed-bb4c20764671"],
    "examinerIds": ["a4a8fac8-8d52-4845-8e47-da0dfe73dddb"],
    "writtenExamData": {
      "solutionType": SolutionType.Official
    }
  }
})
}
</script>
<script lang="ts">
export type ExamRequestPart = DeepPick<ExamRequest,
  | 'created'
  | 'state'
  | 'id'
  | 'document.id'
  | 'document.semester'
  | 'document.downloadable'
  | 'document.date'
  | 'document.type'
  | 'document.faculty.id'
  | 'document.faculty.displayName'
  | 'document.lectures.id'
  | 'document.lectures.displayName'
  | 'document.examiners.id'
  | 'document.examiners.displayName'
  | 'document.file'
  | 'document.originalFile'
>
</script>
<style lang="scss">
.pdf {
  margin: auto;
  width: clamp(400px, 50%, 800px);
  aspect-ratio: 1 / 1.4143;
}
</style>