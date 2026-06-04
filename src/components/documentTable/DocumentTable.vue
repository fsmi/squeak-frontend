<template>
  <lecture-comment-box v-if="showLectureNotes" :documents="data.data.value" />
  <PaginatedTable
    v-model="data"
    v-model:selected-ids="selectedDocumentsIds"
    table-id="document-table"
    :row-props="
      ({ item }: Record<'item', Document>) => ({
        class: {
          'public-doc': !item.public,
          'selected-doc': $cart.hasDocument(item.id),
        },
      })
    "
    :headers="headers"
  >
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.icons="{ value }">
      <v-row class="h-100 align-center">
        <DocumentTypeIcon :document-type="value.type" />
        <LanguageIcon
          v-if="fromAPILanguageCode(value.language) in Language"
          :language="Language[fromAPILanguageCode(value.language)]"
        />
        <RatingIcon
          v-if="value.rating !== Rating.Neutral"
          :rating="value.rating"
        />
        <SolutionTypeIcon
          v-if="value.solution"
          :solution="value.solution"
          class="mx-2"
        />
      </v-row>
    </template>
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.cartButton="{ value }">
      <div style="display: flex; gap: 0.25em">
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
      </div>
    </template>
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.downloadButton="{ value }">
      <div style="display: flex">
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
          variant="text"
          rounded="pill"
          @click="useViewDocument(value.file)"
        />
      </div>
    </template>
    <template #expanded-row="{ columns, item }">
      <tr>
        <td :colspan="columns.length">
          <DocumentDetail :document-id="item.id" />
        </td>
      </tr>
    </template>
  </PaginatedTable>
</template>

<script setup lang="ts">
import { mdiCart, mdiCartRemove, mdiDownload, mdiEye } from "@mdi/js";
import { computed, ref, toRef } from "vue";
import LectureCommentBox from "@/components/documentTable/LectureCommentBox.vue";
import DocumentTypeIcon from "@/components/iconsWithTooltip/DocumentTypeIcon.vue";
import SolutionTypeIcon from "@/components/iconsWithTooltip/SolutionTypeIcon.vue";
import RatingIcon from "@/components/iconsWithTooltip/RatingIcon.vue";
import { graphql } from "@/model/generated";
import {
  Rating,
  type Document,
  type DocumentFilter,
  type WrittenExam,
} from "@/model/generated/graphql";
import { getCombinedNameString } from "@/utils/DataParsingService";
import { useI18n } from "vue-i18n";
import { useCart } from "@/stores/cart";
import { useViewDocument } from "@/utils/ViewDocument";
import DocumentDetail from "@/components/documentTable/DocumentDetail.vue";
import { fromAPILanguageCode, Language } from "@/utils/Locale";
import LanguageIcon from "../iconsWithTooltip/LanguageIcon.vue";
import { usePaginatedData } from "@/utils/PaginatedData.js";
import PaginatedTable from "@/composable/PaginatedTable.vue";

const { t: $t } = useI18n();
const $cart = useCart();

const headers = computed(() => [
  {
    title: $t("documentSelection.documentTable.enumerationColumnLabel"),
    key: "index",
    sortable: false,
    value: (doc: DocumentQueryResults) => doc.id,
  },
  {
    title: "",
    key: "icons",
    sortable: false,
    value: (doc: DocumentQueryResults) => ({
      rating: doc.rating,
      type: doc.type,
      solution: (doc as WrittenExam)?.solution,
      language: doc.language,
    }),
  },
  {
    title: $t("documentSelection.documentTable.lecturesColumnLabel"),
    key: "lectures",
    sortable: false,
    value: (doc: DocumentQueryResults) => getCombinedNameString(doc.lectures),
  },
  {
    title: $t("documentSelection.documentTable.examinersColumnLabel"),
    key: "examiners",
    sortable: false,
    value: (doc: DocumentQueryResults) => getCombinedNameString(doc.examiners),
  },
  {
    title: $t("documentSelection.documentTable.semesterColumnLabel"),
    key: "semester",
    sortable: false,
  },
  {
    title: $t("documentSelection.documentTable.pageCountColumnLabel"),
    key: "numPages",
    sortable: false,
  },
  {
    title: "",
    key: "cartButton",
    sortable: false,
    value: "id",
  },
  {
    title: "",
    key: "downloadButton",
    sortable: false,
    value: (doc: DocumentQueryResults) => ({
      file: doc.file,
      downloadable: doc.downloadable,
    }),
  },
]);

const selectedDocumentsIds = ref<string[]>([]);

function isSelected(documentId: string): boolean {
  return selectedDocumentsIds.value.includes(documentId);
}

function addToCart(documentId: string): void {
  function addOne(documentId: string) {
    if (!$cart.hasDocument(documentId)) {
      const document = data.data.value.find(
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
    for (const selectedDocId of selectedDocumentsIds.value) {
      addOne(selectedDocId);
    }
  } else {
    addOne(documentId);
  }
}

function removeFromCart(documentId: string): void {
  if (isSelected(documentId)) {
    for (const selectedDocId of selectedDocumentsIds.value) {
      $cart.removeDocument(selectedDocId);
    }
  } else {
    $cart.removeDocument(documentId);
  }
}

const props = defineProps<{
  filterData: DocumentFilter[];
  showLectureNotes?: boolean;
}>();
const filters = toRef(props, "filterData");

const data = usePaginatedData(
  {
    query: graphql(`
      query fetchDocumentData(
        $filters: [DocumentFilter!]!
        $itemsPerPage: Int!
        $cursor: Cursor
      ) {
        documents(count: $itemsPerPage, cursor: $cursor, filters: $filters) {
          totalAvailable
          cursor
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
            language
            numPages
            semester
            rating
            downloadable
            file
            public
            ... on WrittenExam {
              solution
            }
          }
        }
      }
    `),
    extractCursor: (data) => data.documents.cursor,
    extractData: (data) => data.documents.results,
    extractTotal: (data) => data.documents.totalAvailable,
  },
  10,
  filters,
  "DocumentTable",
);
type DocumentQueryResults = (typeof data.pageItems)["value"][0];
</script>

<style>
#document-table .public-doc {
  background-color: #fcf8e3;
}

/* TODO: Resolve to same color as list-item variant tonal */
#document-table .selected-doc {
  background-color: #e4e4e4 !important;
}
</style>
