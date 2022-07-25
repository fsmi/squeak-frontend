<template>
  <v-table>
    <thead>
      <tr>
        <th class="text-left">#</th>
        <th class="text-left">Icons</th>
        <th class="text-left">Lectures</th>
        <th class="text-left">Examiners</th>
        <th class="text-left">Semester</th>
        <th class="text-left">Pages</th>
        <th>Buttons</th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="(item, index) in documents"
        :key="item.id"
        :class="{ 'public-doc': !item.public }"
      >
        <td>{{ index + 1 }}</td>
        <td>
          <v-icon
            v-if="item.type === DocumentType.ORAL_EXAM"
            :icon="mdiMessage"
          />
          <v-icon
            v-else-if="item.type === DocumentType.WRITTEN_EXAM"
            :icon="mdiPencil"
          />
          <v-icon
            v-else-if="item.type === DocumentType.ORAL_REEXAM"
            :icon="mdiMessagePlus"
          />
          <v-icon
            v-else-if="item.type === DocumentType.WRITTEN_MOCK"
            :icon="mdiPencilPlus"
          />
          <v-icon v-else :icon="mdiBatteryUnknown" />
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
        <td>{{ item.lectures?.map((x) => x.displayName).join(", ") }}</td>
        <td>{{ item.examiners?.map((x) => x.displayName).join(", ") }}</td>
        <td>{{ item.semester }}</td>
        <td>{{ item.numPages }}</td>
        <td><document-table-button-group :document="item" /></td>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable";
import gql from "graphql-tag";
import {
  mdiMessage,
  mdiBatteryUnknown,
  mdiSeal,
  mdiThumbDown,
  mdiPencil,
  mdiPencilPlus,
  mdiMessagePlus,
  mdiEye,
} from "@mdi/js";
import { DocumentType } from "~/models/DocumentType";
import { Rating } from "~/models/Rating";
import { watch } from "@vue/runtime-core";
import DocumentTableButtonGroup from "~/components/documentTable/DocumentTableButtonGroup.vue";

const props = defineProps({
  filterData: Object as () => {
    lectureIds?: string[];
    examinerIds?: string[];
    documentTypes?: string[];
    showHidden: boolean;
    onlyDownloadable: boolean;
    onlyExcellent: boolean;
  },
});

const createFilter = (props: {
  lectureIds?: string[];
  examinerIds?: string[];
  documentTypes?: string[];
  showHidden: boolean;
  onlyDownloadable: boolean;
  onlyExcellent: boolean;
}) => {
  const result = [];
  if (props.lectureIds) {
    result.push({ lectures: props.lectureIds });
  }
  if (props.examinerIds) {
    result.push({ examiners: props.examinerIds });
  }
  if (props.documentTypes) {
    result.push({ documentType: props.documentTypes });
  }
  if (!props.showHidden) {
    result.push({ public: true });
  }
  if (props.onlyDownloadable) {
    result.push({ downloadable: true });
  }
  if (props.onlyExcellent) {
    result.push({ rating: [Rating.EXCELLENT] });
  }
  return result;
};
const { result, refetch } = useQuery<any, any>(
  gql`
    query documentData($filters: [DocumentFilter!]!) {
      documents(cursor: null, filters: $filters) {
        results {
          id
          type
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
          public
        }
      }
    }
  `,
  {
    filters: createFilter(props.filterData),
  },
  {
    prefetch: false,
  }
);
watch(
  () => props.filterData,
  () => {
    refetch({ filters: createFilter(props.filterData) });
  }
);
const documents = computed(() => result.value?.documents.results || []);
</script>
<style scoped>
.public-doc {
  background-color: #fcf8e3;
}
.public-doc:hover {
  background-color: #faf2cc !important;
}
</style>
