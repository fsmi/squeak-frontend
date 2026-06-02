<template>
  <FilePreviewLayout>
    <div id="protocol-filters">
      <DocumentFilterSettings
        :selected-other-filters="[OtherFilters.ShowHidden]"
        @filter-options="filterData = $event"
        @manual-filtered="manuallyFiltered = $event"
      />
    </div>
    <v-data-table
      id="document-admin-table"
      v-model:items-per-page="itemsPerPage"
      :loading="query.loading.value"
      :loading-text="$t('documentSelection.documentTable.loadingLabel')"
      :items-per-page-options="[
        { value: 10, title: '10' },
        { value: 25, title: '25' },
        { value: 50, title: '50' },
        { value: 100, title: '100' },
      ]"
      :items-per-page-text="
        $t('documentSelection.documentTable.itemCountLabel')
      "
      show-expand
      :items="documents"
      :headers="[
        {
          title: $t('documentAdministration._headings.#'),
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
          title: $t('documentAdministration._headings.semester'),
          key: 'semester',
          sortable: false,
        },
        {
          title: $t('documentAdministration._headings.lectures'),
          sortable: false,
          key: 'lectures',
          value: (document: DocumentQueryResults) =>
            getCombinedNameString(document.lectures),
        },
        {
          title: $t('documentAdministration._headings.examiners'),
          sortable: false,
          key: 'examiner',
          value: (document: DocumentQueryResults) =>
            getCombinedNameString(document.examiners),
        },
      ]"
    >
      <!-- eslint-disable-next-line vue/valid-v-slot -->
      <template #item.index="{ index }">
        {{ index + 1 }}
      </template>
      <!-- eslint-disable-next-line vue/valid-v-slot -->
      <template #item.icons="{ value }">
        <v-row>
          <DocumentTypeIcon :document-type="value.type" />
          <LanguageIcon
            v-if="value.language in Language"
            :language="Language[value.language as LanguageKeys]"
          />
          <RatingIcon
            v-if="value.rating !== Rating.Neutral"
            :rating="value.rating"
          />
        </v-row>
        <v-row v-if="value.solution">
          <SolutionTypeIcon :solution="value.solution" />
        </v-row>
        <v-row> </v-row>
      </template>
      <template #expanded-row="{ columns, item, index }">
        <tr>
          <td :colspan="columns.length">
            <!-- v-if="$auth.hasPermission(Permission.AccessDocumentMetadata)" -->
            <DocumentDetail
              :document-id="item.id"
              edit
              @update:data="documents[index] = $event"
            />
          </td>
        </tr>
      </template>
    </v-data-table>
  </FilePreviewLayout>
</template>

<script setup lang="ts">
import { useQuery, type UseQueryReturn } from "@vue/apollo-composable";
import { watchEffect } from "vue";
import { graphql } from "@/model/generated/gql";
import {
  Rating,
  type DocumentFilter,
  type WrittenExam,
} from "@/model/generated/graphql";
import { definePage } from "vue-router/auto";
import { ref } from "vue";
import DocumentFilterSettings, {
  OtherFilters,
} from "@/components/documentFilterSettings/DocumentFilterSettings.vue";
import { useQueryResult } from "@/utils/ResultWrapper";
import { getCombinedNameString } from "@/utils/DataParsingService";
import DocumentDetail from "@/components/documentTable/DocumentDetail.vue";
import FilePreviewLayout from "@/layouts/FilePreviewLayout.vue";
import { Language, type LanguageKeys } from "@/utils/Locale";
import DocumentTypeIcon from "@/components/iconsWithTooltip/DocumentTypeIcon.vue";
import LanguageIcon from "@/components/iconsWithTooltip/LanguageIcon.vue";
import RatingIcon from "@/components/iconsWithTooltip/RatingIcon.vue";
import SolutionTypeIcon from "@/components/iconsWithTooltip/SolutionTypeIcon.vue";

const TAG = "DocumentAdministration";

const filterData = ref<DocumentFilter[]>([]);
const manuallyFiltered = ref(false);
const itemsPerPage = ref<number>(10);

const query = useQuery(
  graphql(`
    query fetchDocumentForAdministration(
      $filters: [DocumentFilter!]!
      $count: Int!
    ) {
      documents(count: $count, cursor: null, filters: $filters) {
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
  {
    count: itemsPerPage.value,
    filters: filterData.value,
  },
);

type DocumentQueryResults = (typeof query extends UseQueryReturn<
  infer T,
  infer _B
>
  ? T
  : never)["documents"]["results"][0];
const documents = ref<DocumentQueryResults[]>([]);

useQueryResult(
  query,
  (data) => {
    if (data.documents.results) {
      documents.value = [...data.documents.results];
      info(TAG, `Successfully fetched document data`);
    } else {
      error(TAG, `failed to fetch document data`, { err: data });
    }
  },
  false,
);
watchEffect(() => {
  query.refetch({ count: itemsPerPage.value, filters: filterData.value });
});
query.start();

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
