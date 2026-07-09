<template>
  <FilePreviewLayout>
    <div id="protocol-filters">
      <DocumentFilterSettings
        :selected-other-filters="[OtherFilters.ShowHidden]"
        @filter-options="filterData = $event"
        @manual-filtered="manuallyFiltered = $event"
      />
    </div>
    <PaginatedTable id="document-admin-table" v-model="data" :headers="headers">
      <!-- eslint-disable-next-line vue/valid-v-slot -->
      <template #item.icons="{ value }">
        <v-row>
          <DocumentTypeIcon :document-type="value.type" />
          <LanguageIcon
            v-if="value.language in Language"
            :language="Language[value.language as LanguageKeys]"
            :code="useLanguageCode"
          />
          <RatingIcon
            v-if="value.rating !== Rating.Neutral"
            :rating="value.rating"
          />
        </v-row>
        <v-row v-if="value.solution">
          <SolutionTypeIcon :solution="value.solution" />
        </v-row>
      </template>
      <!-- eslint-disable -->
      <template
        v-if="!$auth[Permission.QueryDocumentsById]"
        #item.data-table-expand
      />
      <!-- eslint-enable -->
      <template #expanded-row="{ columns, item, index }">
        <tr>
          <td :colspan="columns.length">
            <!-- v-if="$auth.hasPermission(Permission.AccessDocumentMetadata)" -->
            <DocumentDetail
              :document-id="item.id"
              edit
              @update:data="data.updateAtPage(index, $event)"
            />
          </td>
        </tr>
      </template>
    </PaginatedTable>
  </FilePreviewLayout>
</template>

<script setup lang="ts">
import { graphql } from "@/model/generated/gql";
import {
  Permission,
  Rating,
  type DocumentFilter,
  type WrittenExam,
} from "@/model/generated/graphql";
import { definePage } from "vue-router/auto";
import { computed, ref } from "vue";
import DocumentFilterSettings, {
  OtherFilters,
} from "@/components/documentFilterSettings/DocumentFilterSettings.vue";
import { getCombinedNameString } from "@/utils/DataParsingService";
import DocumentDetail from "@/components/documentTable/DocumentDetail.vue";
import FilePreviewLayout from "@/layouts/FilePreviewLayout.vue";
import { Language, type LanguageKeys } from "@/utils/Locale";
import DocumentTypeIcon from "@/components/iconsWithTooltip/DocumentTypeIcon.vue";
import LanguageIcon from "@/components/iconsWithTooltip/LanguageIcon.vue";
import RatingIcon from "@/components/iconsWithTooltip/RatingIcon.vue";
import SolutionTypeIcon from "@/components/iconsWithTooltip/SolutionTypeIcon.vue";
import { usePaginatedData } from "@/utils/PaginatedData";
import PaginatedTable from "@/composable/PaginatedTable.vue";
import { useI18n } from "vue-i18n";
import { storeToRefs } from "pinia";
import { usePreferences } from "@/stores/preferences";
import { useAuth } from "@/stores/auth";

const TAG = "DocumentAdministration";

const $auth = storeToRefs(useAuth());
const $preferences = storeToRefs(usePreferences());
const useLanguageCode =
  $preferences["documents.languageCodeInsteadOfFlags.value"];

const filterData = ref<DocumentFilter[]>([]);
const manuallyFiltered = ref(false);
const { t: $t } = useI18n();
const headers = computed(() => [
  {
    title: $t("documentAdministration._headings.#"),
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
    title: $t("documentAdministration._headings.semester"),
    key: "semester",
    sortable: false,
  },
  {
    title: $t("documentAdministration._headings.lectures"),
    sortable: false,
    key: "lectures",
    value: (document: DocumentQueryResults) =>
      getCombinedNameString(document.lectures),
  },
  {
    title: $t("documentAdministration._headings.examiners"),
    sortable: false,
    key: "examiner",
    value: (document: DocumentQueryResults) =>
      getCombinedNameString(document.examiners),
  },
]);

const data = usePaginatedData(
  {
    query: graphql(`
      query fetchDocumentForAdministration(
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
              displayName
            }
            examiners {
              displayName
            }
            semester
            language
            rating
            ... on WrittenExam {
              solution
            }
          }
        }
      }
    `),
    additionalFetchData: () => {},
    extractData: (data) => data.documents.results,
    extractTotal: (data) => data.documents.totalAvailable,
    extractCursor: (data) => data.documents.cursor,
  },
  10,
  filterData,
  { TAG },
);

type DocumentQueryResults = (typeof data.data.value)[0];

definePage({
  meta: {
    access: async () => {
      // This is currently a restriction of the unplug-vue-router package
      // This will be resolved as stated in https://github.com/posva/unplugin-vue-router/issues/231
      const permissions = (await import("@/model/generated/graphql"))
        .Permission;
      return [permissions.UpdateData];
    },
  },
});
</script>
