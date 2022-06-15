<template>
  <v-table v-if="!loading">
    <thead>
    <tr>
      <th class="text-left">
        #
      </th>
      <th class="text-left">
        Icons
      </th>
      <th class="text-left">
        Lectures
      </th>
      <th class="text-left">
        Examiors
      </th>
      <th class="text-left">
        Semester
      </th>
      <th class="text-left">
        Pages
      </th>
      <th>Buttons</th>
    </tr>
    </thead>
    <tbody>
    <tr
        v-for="(item, index) in documents"
        :key="item.id"
    >
      <td>{{ index + 1 }}</td>
      <td>
        <v-icon
            v-if="item.commonType === DocumentType.ORAL_EXAM"
            :icon="mdiMessage"
        />
        <v-icon
            v-else-if="item.commonType === DocumentType.WRITTEN_EXAM"
            :icon="mdiPencil"
        />
        <v-icon
            v-else-if="item.commonType === DocumentType.ORAL_REEXAM"
            :icon="mdiMessagePlus"
        />
        <v-icon
            v-else-if="item.commonType === DocumentType.WRITTEN_MOCK"
            :icon="mdiPencilPlus"
        />
        <v-icon
            v-else
            :icon="mdiBatteryUnknown"
        />
        <v-icon
            v-if="item.rating === Rating.EXCELLENT"
            large
            color="yellow darken-2"
            :icon="mdiSeal"
        />
        <v-icon
            v-else-if="item.rating === Rating.NEEDS_IMPROVEMENT"
            large
            color="red darken-2"
            :icon="mdiThumbDown"
        />
      </td>
      <td>{{ item.lectures?.map(x => x.displayName).join(', ') }}</td>
      <td>{{ item.examiners?.map(x => x.displayName).join(', ') }}</td>
      <td>{{ item.semester }}</td>
      <td>{{ item.numPages }}</td>
      <td><document-table-button-group :document="item"/></td>
    </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">

import {useQuery} from '@vue/apollo-composable'
import gql from "graphql-tag";
import {mdiMessage, mdiBatteryUnknown, mdiSeal, mdiThumbDown, mdiPencil, mdiPencilPlus, mdiMessagePlus} from '@mdi/js'
import {DocumentType} from '~/models/DocumentType';
import {Rating} from "~/models/Rating";
import {watch} from "@vue/runtime-core";
import DocumentTableButtonGroup from "~/components/documenttable/documentTableButtonGroup.vue";

const props = defineProps({
  filterData: Object as () => {
    lectureIds?: string[],
    examinerIds?: string[],
    documentTypes?: string[]
  }
})
const createFilter = (props: {
  lectureIds?: string[],
  examinerIds?: string[],
  documentTypes?: string[]
}) => {
  const result = []
  if (props.lectureIds) {
    result.push({lectures: props.lectureIds})
  }
  if (props.examinerIds) {
    result.push({examiners: props.examinerIds})
  }
  if (props.documentTypes) {
    result.push({documentType: props.documentTypes})
  }
  return result
}
const {
  result,
  loading,
  refetch
} = useQuery<any, any>(gql`
  query documentData($filters:[DocumentFilter!]!) {
    documents(cursor: null , filters: $filters){
      results {
        id
        commonType
        lectures {
            displayName
        }
        examiners {
            displayName
        }
        numPages
        semester
        rating
        downloadable
        file
      }
    }
  }
  `, {
  filters: createFilter(props.filterData)
}, {
  prefetch: false
})
watch(() => props.filterData, () => {
  console.log(JSON.stringify({filters: createFilter(props.filterData)}))
  refetch({filters: createFilter(props.filterData)})
})
const documents = computed(() => result.value?.documents.results || [])
</script>

<style scoped></style>