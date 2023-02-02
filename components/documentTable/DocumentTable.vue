<template>
  <v-table>
    <thead>
      <tr>
        <th>
          {{ $t("documentSelection.documentTable.enumerationColumnLabel") }}
        </th>
        <th />
        <th>{{ $t("documentSelection.documentTable.lecturesColumnLabel") }}</th>
        <th>
          {{ $t("documentSelection.documentTable.examinersColumnLabel") }}
        </th>
        <th>{{ $t("documentSelection.documentTable.semesterColumnLabel") }}</th>
        <th>
          {{ $t("documentSelection.documentTable.pageCountColumnLabel") }}
        </th>
        <th>{{ $t("documentSelection.documentTable.actionsColumnLabel") }}</th>
        <th />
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
          <v-icon :icon="DocumentTypeToIcon[item.type]" />
          <v-icon
            v-if="item.rating === Rating.Excellent"
            large
            color="yellow darken-2"
            :icon="mdiSeal"
          />
          <v-icon
            v-else-if="item.rating === Rating.NeedsImprovement"
            large
            color="red darken-2"
            :icon="mdiThumbDown"
          />
        </td>
        <td>{{ getCombinedNameString(item.lectures) }}</td>
        <td>{{ getCombinedNameString(item.examiners) }}</td>
        <td>{{ item.semester }}</td>
        <td>{{ item.numPages }}</td>
        <td>
          <div style="display: flex; gap: 0.25em">
            <v-btn
              v-if="!documentSelection.hasDocument(item.id)"
              :icon="mdiCart"
              variant="flat"
              rounded="pill"
              @click="addToCart(item.id)"
            />
            <v-btn
              v-else
              :icon="mdiCartRemove"
              variant="flat"
              rounded="pill"
              @click="removeFromCart(item.id)"
            />
            <v-btn
              v-if="item.downloadable && item.file"
              :icon="mdiDownload"
              :href="item.file"
              variant="flat"
              rounded="pill"
              target="_blank"
            />
          </div>
        </td>
        <td>
          <div style="display: flex">
            <v-btn :icon="mdiSquareEditOutline" variant="flat" rounded="pill" />
            <v-btn
              v-if="item.file"
              :icon="mdiEye"
              :href="item.file"
              variant="flat"
              rounded="pill"
              target="_blank"
            />
          </div>
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
import {
  mdiCart,
  mdiCartRemove,
  mdiDownload,
  mdiEye,
  mdiSeal,
  mdiSquareEditOutline,
  mdiThumbDown,
} from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { watch } from "vue";
import { graphql } from "~/model/generated";
import { DocumentFilter, Rating } from "~/model/generated/graphql";
import { getCombinedNameString } from "~/utils/DataParsingService";
import { DocumentTypeToIcon } from "~/utils/DocumentType";

const documentSelection = useCart();

const props = defineProps({
  filterData: {
    type: Object as () => DocumentFilter[],
    required: true,
  },
});

function addToCart(id: string) {
  if (!documentSelection.hasDocument(id)) {
    documentSelection.addDocument(id);
  }
}

function removeFromCart(id: string) {
  documentSelection.removeDocument(id);
}

const { result, refetch } = useQuery(
  graphql(`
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
  `),
  {
    filters: props.filterData,
  }
);
watch(
  () => props.filterData,
  () => {
    refetch({ filters: props.filterData });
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
