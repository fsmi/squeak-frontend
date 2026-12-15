<template>
  <lecture-comment-box v-if="showLectureNotes" :documents="data.data.value" />
  <PaginatedTable
    id="document-table"
    v-model="data"
    v-model:selected-ids="selectedDocumentsIds"
    :row-props="
      ({ item, index }: TableRowPropsArgs) => ({
        onmouseover: () => {
          hoveredRow = index;
        },
        onmouseleave: () => {
          hoveredRow = undefined;
        },
        class: {
          'bg-surface-container': !item.public,
          'bg-inverse-primary': $cart.hasDocument(item.id),
        },
        style: !useFlagAsBackground
          ? ''
          : `
          background-image: url('/img/flags/${fromAPILanguageCode(item.languages[0] as LanguageCodes)}.webp');
          background-size: contain;
          background-repeat: initial;
        `,
      })
    "
    :headers="headers"
  >
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.icons="{ value }">
      <v-row class="align-center ma-1 ga-1">
        <DocumentTypeIcon :document-type="value.type" />
        <template v-for="language in value.languages" :key="language">
          <LanguageIcon
            v-if="fromAPILanguageCode(language) in Language"
            :language="Language[fromAPILanguageCode(language)]"
            :code="useLanguageCode"
          />
        </template>
        <RatingIcon
          v-if="value.rating !== Rating.Neutral"
          :rating="value.rating"
        />
      </v-row>
    </template>
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.textIcons="{ value }">
      <v-row class="align-center ma-1 ga-1">
        <SolutionTypeIcon
          v-if="value.solution"
          :solution="value.solution"
          label
          class="mx-2"
        />
        <CommentIcon
          v-if="value.publicComment"
          label
          :comment="value.publicComment"
        />
        <CommentIcon
          v-if="value.internalComment"
          :comment="value.internalComment"
          :icon="mdiCommentAlertOutline"
          label
          color="secondary"
        />
      </v-row>
    </template>
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.combinedIcons="{ value }">
      <v-row class="align-center ma-1 ga-1">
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
          label
        />
        <CommentIcon
          v-if="value.publicComment"
          :comment="value.publicComment"
          label
        />
        <CommentIcon
          v-if="value.internalComment"
          :comment="value.internalComment"
          :icon="mdiCommentAlert"
          color="primary"
          label
        />
      </v-row>
    </template>
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.cart-buttons="{ value, index }">
      <div class="d-flex flex-row align-center ma-1 ga-1">
        <v-btn
          v-if="!$cart.hasDocument(value.id)"
          :icon="mdiCart"
          rounded="pill"
          :color="index === hoveredRow ? 'inverse-primary' : undefined"
          :variant="index === hoveredRow ? 'flat' : 'text'"
          @click="() => addToCart(value.id)"
        />
        <v-btn
          v-else
          :icon="mdiCartRemove"
          rounded="pill"
          :color="index === hoveredRow ? 'inverse-primary' : undefined"
          :variant="index === hoveredRow ? 'flat' : 'text'"
          @click="() => removeFromCart(value.id)"
        />
      </div>
    </template>
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template #item.buttons="{ value }">
      <div class="d-flex flex-row align-center ma-0 ga-1 pa-0">
        <v-btn
          v-if="$auth[Permission.QueryDocumentsById]"
          v-tooltip="$t('documentSelection.documentTable.editDocumentTooltip')"
          :icon="mdiPencil"
          variant="text"
          rounded="pill"
          :to="`/admin/documents/edit/${value.id}`"
        />
        <v-btn
          v-if="value.file && value.downloadable"
          :icon="mdiDownload"
          variant="text"
          rounded="pill"
          target="_blank"
          @click="downloadDocument(value.file, 'document')"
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

    <!-- eslint-disable -->
    <template
      v-if="!$auth[Permission.QueryDocumentsById]"
      #item.data-table-expand
    />
    <!-- eslint-disable-next-line vue/valid-v-slot -->
    <template
      #header.data-table-select="{ allSelected, someSelected, selectAll }"
    >
      <v-checkbox-btn
        v-tooltip="$t('documentSelection.documentTable.selectAllTooltip')"
        :model-value="allSelected"
        :indeterminate="someSelected && !allSelected"
        @update:model-value="selectAll(!allSelected)"
      />
    </template>
    <!-- eslint-enable -->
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
import {
  mdiCart,
  mdiCartRemove,
  mdiCommentAlert,
  mdiCommentAlertOutline,
  mdiDownload,
  mdiEye,
  mdiPencil,
} from "@mdi/js";
import { computed, ref, toRef } from "vue";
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
import { downloadDocument, useViewDocument } from "@/utils/ViewDocument";
import DocumentDetail from "@/components/documentTable/DocumentDetail.vue";
import {
  fromAPILanguageCode,
  Language,
  type LanguageCodes,
} from "@/utils/Locale";
import LanguageIcon from "../iconsWithTooltip/LanguageIcon.vue";
import { usePaginatedData } from "@/utils/PaginatedData.js";
import PaginatedTable from "@/composable/PaginatedTable.vue";
import type { VDataTable } from "vuetify/lib/components/index.js";
import { storeToRefs } from "pinia";
import { usePreferences } from "@/stores/preferences.js";
import CommentIcon from "../iconsWithTooltip/CommentIcon.vue";
import { useAuth } from "@/stores/auth.js";

const { t: $t } = useI18n();
const $cart = useCart();
const $preferences = storeToRefs(usePreferences());
const $auth = useAuth();
type MutableArray<T> = T extends readonly (infer U)[] ? U[] : T;
type TableRowPropsArgs = { item: Document; index: number };

const useLanguageCode =
  $preferences["documents.languageCodeInsteadOfFlags.value"];
const useFlagAsBackground =
  $preferences["_eastereggs.documentRowsFlagsBackground.value"];

const hoveredRow = ref<number>();
const headers = computed<VDataTable["$props"]["headers"]>(() => {
  const headers: MutableArray<
    Exclude<VDataTable["$props"]["headers"], undefined>
  > = [
    {
      title: "",
      key: "data-table-select",
      fixed: true,
    },
    {
      title: $t("documentSelection.documentTable.enumerationColumnLabel"),
      key: "index",
      sortable: false,
      value: (doc: DocumentQueryResults) => doc.id,
    },
  ];
  if ($preferences["documents.separateChips.value"].value) {
    headers.push(
      ...[
        {
          title: "",
          key: "icons",
          sortable: false,
          value: (doc: DocumentQueryResults) => ({
            rating: doc.rating,
            type: doc.type,
            languages: doc.languages,
          }),
        },
        {
          title: "",
          key: "textIcons",
          sortable: false,
          value: (doc: DocumentQueryResults) => ({
            solution: (doc as WrittenExam)?.solution,
            publicComment: doc.publicComment,
            internalComment: doc.internalComment,
          }),
        },
      ],
    );
  } else {
    headers.push({
      title: "",
      key: "combinedIcons",
      sortable: false,
      value: (doc: DocumentQueryResults) => ({
        rating: doc.rating,
        type: doc.type,
        languages: doc.languages,
        solution: (doc as WrittenExam)?.solution,
        publicComment: doc.publicComment,
        internalComment: doc.internalComment,
      }),
    });
  }
  headers.push(
    // ts does not believe me if I tell him that "end" is of type "end"
    // @ts-ignore
    ...[
      {
        title: $t("documentSelection.documentTable.lecturesColumnLabel"),
        key: "lectures",
        sortable: false,
        value: (doc: DocumentQueryResults) =>
          getCombinedNameString(doc.lectures),
      },
      {
        title: $t("documentSelection.documentTable.examinersColumnLabel"),
        key: "examiners",
        sortable: false,
        value: (doc: DocumentQueryResults) =>
          getCombinedNameString(doc.examiners),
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
        key: "buttons",
        sortable: false,
        headerProps: {
          class: "ma-0 pa-0",
        },
        cellProps: {
          class: "ma-0 pa-0",
        },
        value: (doc: DocumentQueryResults) => ({
          file: doc.file,
          downloadable: doc.downloadable,
          id: doc.id,
        }),
      },
      {
        fixed: "end",
        title: "",
        key: "cart-buttons",
        sortable: false,
        headerProps: {
          class: "mx-0 px-0",
        },
        cellProps: {
          class: "mx-0 px-0",
        },
        value: (doc: DocumentQueryResults) => ({
          file: doc.file,
          downloadable: doc.downloadable,
          id: doc.id,
        }),
      },
      {
        title: "",
        key: "data-table-expand",
        fixed: "end",
      },
    ],
  );
  return headers;
});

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
    $cart.prepareDocument(...selectedDocumentsIds.value);
  } else {
    addOne(documentId);
    $cart.prepareDocument(documentId);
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
        $hasInternalDataPermission: Boolean!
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
              availableRewards {
                documentType
                language
              }
            }
            examiners {
              displayName
            }
            internalComment @include(if: $hasInternalDataPermission)
            publicComment
            languages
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
    additionalFetchData: () => ({
      hasInternalDataPermission: $auth["ACCESS_INTERNAL_DOCUMENT_DATA"],
    }),
    extractCursor: (data) => data.documents.cursor,
    extractData: (data) => data.documents.results,
    extractTotal: (data) => data.documents.totalAvailable,
  },
  $preferences["documents.defaultItemsPerPage.value"].value,
  filters,
  { TAG: "DocumentTable" },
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

.bg-flag {
  background-image: var(--flag);
  background-size: contain;
}
</style>
