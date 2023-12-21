<template>
  <lecture-comment-box :documents="documents" />
  <v-data-table
    v-model="selectedDocumentsIds"
    :headers="headers"
    :items="documents"
    item-selectable
    select-strategy="page"
    item-value="id"
    show-select
    show-expand
    :row-props="
      ({ item }) => {
        if ($cart.cart.documents[item.id]) {
          return {
            class: 'selected-doc',
          };
        }
      }
    "
  >
    <template #item.index="{ index }">
      {{ index + 1 }}
    </template>
    <template #item.rating="{ value }">
      <DocumentTypeIcon :document-type="value.type" />
      <RatingIcon
        v-if="value.rating !== Rating.Neutral"
        :rating="value.rating"
      />
    </template>
    <template #item.examiners="{ value }">
      {{ getCombinedNameString(value) }}
    </template>
    <template #item.lectures="{ value }">
      {{ getCombinedNameString(value) }}
    </template>
    <template #item.cart="{ value }">
      <v-btn
        v-if="!$cart.hasDocument(value)"
        :icon="mdiCart"
        variant="text"
        rounded="pill"
        @click="() => addToCart(value)"
      />
      <v-btn
        v-else
        :icon="mdiCartRemove"
        variant="text"
        rounded="pill"
        @click="() => removeFromCart(value)"
      />
    </template>
    <template #item.document="{ value }">
      <v-btn
        v-if="value.file && value.downloadable"
        :icon="mdiDownload"
        :href="value.file"
        variant="text"
        rounded="pill"
        target="_blank"
      />
      <v-btn
        v-else-if="value.file && !value.downloadable"
        :icon="mdiEye"
        variant="flat"
        rounded="pill"
        @click="useViewDocument(value.file)"
      />
    </template>
    <template #expanded-row="{ item }">
      <v-table>
        <tr v-if="item.publicComment">
          <td>Public Comment</td>
          <td>{{ item.publicComment }}</td>
        </tr>
        <template v-for="metadata in item.metadata" v-if="item.metadata">
          <tr v-if="metadata">
            <td>{{ metadata.key }}</td>
            <td>{{ metadata.data.value }}</td>
          </tr>
        </template>
      </v-table>
      {{ console.log(item.metadata) }}
    </template>
  </v-data-table>
</template>

<script setup lang="ts">
import { mdiCart, mdiCartRemove, mdiDownload, mdiEye } from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { computed, ref, watch } from "vue";
import LectureCommentBox from "@/components/documentTable/LectureCommentBox.vue";
import DocumentTypeIcon from "@/components/iconsWithTooltip/DocumentTypeIcon.vue";
import RatingIcon from "@/components/iconsWithTooltip/RatingIcon.vue";
import { graphql } from "@/model/generated";
import {
  Rating,
  type DocumentFilter,
  type Document,
} from "@/model/generated/graphql";
import { getCombinedNameString } from "@/utils/DataParsingService";
import { useI18n } from "vue-i18n";
import { useCart, type Documents } from "@/stores/cart";
import { useViewDocument } from "@/utils/ViewDocument";
import type { VDataTable } from "vuetify/lib/components/index.mjs";
import { parseWithValue } from "@/utils/MetadataOperation";

const { t: $t } = useI18n();
const $cart = useCart();

const selectedDocumentsIds = ref<string[]>([]);

const allSelected = computed({
  get: () =>
    documents.value.filter((document) => !isSelected(document.id)).length == 0,
  set(newAllSelected) {
    if (newAllSelected) {
      selectedDocumentsIds.value = documents.value.map(
        (document) => document.id,
      );
    } else {
      selectedDocumentsIds.value = [];
    }
  },
});

function isSelected(documentId: string): boolean {
  return selectedDocumentsIds.value.includes(documentId);
}

function addToCart(documentId: string): void {
  function addOne(documentId: string) {
    if (!$cart.hasDocument(documentId)) {
      const document = documents.value.find(
        (someDoc) => someDoc.id === documentId,
      );

      if (document === undefined) {
        throw new Error(
          $t("documentTable.documentSelectedNotAvailable", {
            documentId,
          }),
        );
      }

      $cart.addDocument(document);
    }
  }

  if (isSelected(documentId)) {
    for (let selectedDocId of selectedDocumentsIds.value) {
      addOne(selectedDocId);
    }
  } else {
    addOne(documentId);
  }
}

function removeFromCart(documentId: string): void {
  if (isSelected(documentId)) {
    for (let selectedDocId of selectedDocumentsIds.value) {
      $cart.removeDocument(selectedDocId);
    }
  } else {
    $cart.removeDocument(documentId);
  }
}

const props = defineProps({
  filterData: {
    type: Object as () => DocumentFilter[],
    required: true,
  },
});

const { result, refetch } = useQuery(
  graphql(`
    query documentData($filters: [DocumentFilter!]!) {
      documents(cursor: null, filters: $filters) {
        results {
          id
          type
          lectures {
            id
            displayName
            comment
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
          publicComment
          metadata {
            key
            value {
              json
            }
          }
        }
      }
    }
  `),
  {
    filters: props.filterData,
  },
);
watch(
  () => props.filterData,
  () => {
    refetch({ filters: props.filterData });
  },
);
const documents = computed(() => {
  const data = result.value?.documents.results || [];
  return data.map(({ metadata, ...rem }) => {
    if (metadata === undefined || metadata.length === 0) {
      return {
        ...rem,
        metadata: undefined,
      };
    } else {
      const data = metadata.map(({ key, value }) => {
        const parsed = parseWithValue(key, value.json);
        if (parsed.state === "Error") {
          return undefined;
        } else {
          return {
            key,
            data: parsed.result,
          };
        }
      });
      return {
        ...rem,
        metadata: data,
      };
    }
  });
});

const headers: InstanceType<typeof VDataTable>["headers"] = [
  {
    title: $t("documentSelection.documentTable.enumerationColumnLabel"),
    key: "index",
  },
  {
    title: "",
    key: "rating",
    value: ({ type, rating }) => ({ type, rating }),
  },
  {
    title: $t("documentSelection.documentTable.lecturesColumnLabel"),
    key: "lectures",
  },
  {
    title: $t("documentSelection.documentTable.examinersColumnLabel"),
    key: "examiners",
  },
  {
    title: $t("documentSelection.documentTable.semesterColumnLabel"),
    key: "semester",
  },
  {
    title: $t("documentSelection.documentTable.pageCountColumnLabel"),
    key: "numPages",
    align: "end",
  },
  {
    key: "cart",
    value: ({ id }) => id,
  },
  {
    key: "document",
    value: ({ file, downloadable }) => ({ file, downloadable }),
  },
];
</script>

<style>
.public-doc {
  background-color: #fcf8e3;
}

.public-doc:hover {
  background-color: #faf2cc !important;
}

/* TODO: Resolve to same color as list-item variant tonal */
.selected-doc {
  background-color: #e4e4e4 !important;
}
</style>
