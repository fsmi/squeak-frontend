<template>
  <lecture-comment-box :documents="documents" />
  <v-data-table
    id="document-table"
    v-model="selectedDocumentsIds"
    show-select
    show-expand
    :items="documents"
    :headers="[
      {
        title: $t('documentSelection.documentTable.enumerationColumnLabel'),
        key: 'index',
        sortable: false,
        value: (doc) => doc.id,
      },
      {
        title: '',
        key: 'icons',
        sortable: false,
        value: (doc) => {
          return { rating: doc.rating, type: doc.type };
        },
      },
      {
        title: $t('documentSelection.documentTable.lecturesColumnLabel'),
        key: 'lectures',
        sortable: false,
        value: (doc) => getCombinedNameString(doc.lectures),
      },
      {
        title: $t('documentSelection.documentTable.examinersColumnLabel'),
        key: 'examiners',
        sortable: false,
        value: (doc) => getCombinedNameString(doc.examiners),
      },
      {
        title: $t('documentSelection.documentTable.semesterColumnLabel'),
        key: 'semester',
        sortable: false,
      },
      {
        title: $t('documentSelection.documentTable.pageCountColumnLabel'),
        key: 'numPages',
        sortable: false,
      },
      {
        title: '',
        key: 'cartButton',
        sortable: false,
        value: 'id',
      },
      {
        title: '',
        key: 'downloadButton',
        sortable: false,
        value: (doc) => {
          return {
            file: doc.file,
            downloadable: doc.downloadable,
            isPublic: doc.public,
            id: doc.id,
          };
        },
      },
    ]"
  >
    <template #item.index="{ index }">
      {{ index + 1 }}
    </template>
    <template #item.icons="{ value }">
      <DocumentTypeIcon :document-type="value.type" />
      <RatingIcon
        v-if="value.rating !== Rating.Neutral"
        :rating="value.rating"
      />
    </template>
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
    <template #item.downloadButton="{ value }">
      <div
        style="display: flex"
        :class="{
          'public-doc': !value.isPublic,
          'selected-doc': $cart.hasDocument(value.id),
        }"
      >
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
import { Rating, type DocumentFilter } from "@/model/generated/graphql";
import { getCombinedNameString } from "@/utils/DataParsingService";
import { useI18n } from "vue-i18n";
import { useCart } from "@/stores/cart";
import { useViewDocument } from "@/utils/ViewDocument";

const { t: $t } = useI18n();
const $cart = useCart();

const selectedDocumentsIds = ref<string[]>([]);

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
const documents = computed(() => result.value?.documents.results || []);
</script>

<style>
#document-table .v-data-table__tr:has(.public-doc) {
  background-color: #fcf8e3;
}

/* TODO: Resolve to same color as list-item variant tonal */
#document-table .v-data-table__tr:has(.selected-doc) {
  background-color: #e4e4e4 !important;
}
</style>
