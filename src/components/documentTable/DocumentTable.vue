<template>
  <lecture-comment-box v-if="showLectureNotes" :documents="documents" />
  <v-data-table
    id="document-table"
    v-model="selectedDocumentsIds"
    v-model:items-per-page="itemsPerPage"
    :loading="loading"
    :loading-text="$t('documentSelection.documentTable.loadingLabel')"
    :items-per-page-options="[
      { value: 10, title: '10' },
      { value: 25, title: '25' },
      { value: 50, title: '50' },
      { value: 100, title: '100' },
    ]"
    :items-per-page-text="$t('documentSelection.documentTable.itemCountLabel')"
    show-select
    :show-expand="$auth.hasPermission(Permission.AccessDocumentMetadata)"
    :row-props="
      ({ item }: Record<'item', Document>) => ({
        class: {
          'public-doc': !item.public,
          'selected-doc': $cart.hasDocument(item.id),
        },
      })
    "
    :items="documents"
    :headers="[
      {
        title: $t('documentSelection.documentTable.enumerationColumnLabel'),
        key: 'index',
        sortable: false,
        value: (doc: DocumentQueryResults) => doc.id,
      },
      {
        title: '',
        key: 'icons',
        sortable: false,
        value: (doc: DocumentQueryResults) => ({
          rating: doc.rating,
          type: doc.type,
          solution: (doc as WrittenExam)?.solution,
          language: doc.language,
        }),
      },
      {
        title: $t('documentSelection.documentTable.lecturesColumnLabel'),
        key: 'lectures',
        sortable: false,
        value: (doc: DocumentQueryResults) =>
          getCombinedNameString(doc.lectures),
      },
      {
        title: $t('documentSelection.documentTable.examinersColumnLabel'),
        key: 'examiners',
        sortable: false,
        value: (doc: DocumentQueryResults) =>
          getCombinedNameString(doc.examiners),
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
        value: (doc: DocumentQueryResults) => ({
          file: doc.file,
          downloadable: doc.downloadable,
        }),
      },
    ]"
  >
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.index="{ index }">
      {{ index + 1 }}
    </template>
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
      <v-row> </v-row>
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
          <DocumentDetail
            v-if="$auth.hasPermission(Permission.AccessDocumentMetadata)"
            :document-id="item.id"
          />
        </td>
      </tr>
    </template>
    <template #bottom>
      <v-data-table-footer>
        <template v-if="total" #prepend>
          <div>
            <span style="font-size: 1em">{{
              $t("documentSelection.totalAvailable")
            }}</span>
          </div>
          <div>
            <span class="ps-2 pe-6" style="font-size: 1em">{{ total }}</span>
          </div>
        </template>
      </v-data-table-footer>
    </template>
  </v-data-table>
</template>

<script setup lang="ts">
import { mdiCart, mdiCartRemove, mdiDownload, mdiEye } from "@mdi/js";
import { useQuery, type UseQueryReturn } from "@vue/apollo-composable";
import { computed, ref, watch } from "vue";
import LectureCommentBox from "@/components/documentTable/LectureCommentBox.vue";
import DocumentTypeIcon from "@/components/iconsWithTooltip/DocumentTypeIcon.vue";
import SolutionTypeIcon from "@/components/iconsWithTooltip/SolutionTypeIcon.vue";
import RatingIcon from "@/components/iconsWithTooltip/RatingIcon.vue";
import { graphql } from "@/model/generated";
import {
  Permission,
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
import { useAuth } from "@/stores/auth";
import {
  fromAPILanguageCode,
  Language,
  type LanguageKeys,
} from "@/utils/Locale";
import LanguageIcon from "../iconsWithTooltip/LanguageIcon.vue";

const { t: $t } = useI18n();
const $cart = useCart();
const $auth = useAuth();

const selectedDocumentsIds = ref<string[]>([]);
const itemsPerPage = ref<number>(10);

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

const query = useQuery(
  graphql(`
    query fetchDocumentData($filters: [DocumentFilter!]!, $count: Int!) {
      documents(count: $count, cursor: null, filters: $filters) {
        totalAvailable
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
  {
    count: itemsPerPage.value,
    filters: props.filterData,
  },
);
type DocumentQueryResults = (typeof query extends UseQueryReturn<
  infer T,
  infer _B
>
  ? T
  : never)["documents"]["results"][0];
const { result, loading, refetch } = query;
watch(
  () => [props.filterData, itemsPerPage.value],
  () => {
    refetch({ count: itemsPerPage.value, filters: props.filterData });
  },
);
const documents = computed<DocumentQueryResults[]>(
  () => result.value?.documents.results || [],
);
const total = computed(() => result.value?.documents.totalAvailable);
</script>

<style>
#document-table .public-doc {
  background-color: #fcf8e3;
}

/* TODO: Resolve to same color as list-item variant tonal */
#document-table .selected-doc {
  background-color: #e4e4e4 !important;
}

/* disable advanced pagination features*/
#document-table .v-data-table-footer__pagination,
#document-table .v-data-table-footer__info {
  display: none;
}
</style>
