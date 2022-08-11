<template>
  <v-table>
    <thead>
      <tr>
        <th class="text-left">#</th>
        <th></th>
        <th class="text-left">Vorlesung(en)</th>
        <th class="text-left">Prüfer</th>
        <th class="text-left">Semester</th>
        <th class="text-left">Seitenzahl</th>
        <th>Aktionen</th>
        <th></th>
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
        <td>
          <div style="display: flex">
            <v-btn
              v-if="!documentSelection.includes(item.id)"
              :icon="mdiCart"
              @click="addToCart(item.id)"
              variant="flat"
              color="#ddd"
              rounded="lg"
            />
            <v-btn
              v-if="documentSelection.includes(item.id)"
              :icon="mdiCartRemove"
              @click="removeFromCart(item.id)"
              variant="flat"
              color="#ddd"
              rounded="lg"
            />
            <v-btn
              v-if="item.downloadable && item.file"
              :icon="mdiDownload"
              :href="item.file"
              variant="flat"
              color="#ddd"
              rounded="lg"
              target="_blank"
            />
          </div>
        </td>
        <td><document-table-button-group :document="item" /></td>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable";
import gql from "graphql-tag";
import {
  mdiCart,
  mdiCartRemove,
  mdiDownload,
  mdiMessage,
  mdiBatteryUnknown,
  mdiSeal,
  mdiThumbDown,
  mdiPencil,
  mdiPencilPlus,
  mdiMessagePlus,
} from "@mdi/js";
import { DocumentType } from "~/models/DocumentType";
import { Rating } from "~/models/Rating";
import { watch } from "@vue/runtime-core";
import { useDocumentSelection } from "~/services/globalStateService";

const documentSelection = useDocumentSelection();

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

function addToCart(id: string) {
  if (!documentSelection.value.includes(id)) {
    documentSelection.value.push(id);
  }
}

function removeFromCart(id: string) {
  documentSelection.value = documentSelection.value.filter(elem => elem !== id);
}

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
