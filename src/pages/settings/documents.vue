<template>
  <DefaultLayout>
    <div id="protocol-filters">
      <DocumentFilterSettings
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
      <template #expanded-row="{ columns, item }">
        <tr>
          <td :colspan="columns.length">
            <!-- v-if="$auth.hasPermission(Permission.AccessDocumentMetadata)" -->
            <DocumentDetail :document-id="item.id" edit />
          </td>
        </tr>
      </template>
    </v-data-table>
  </DefaultLayout>
</template>

<script setup lang="ts">
import { useQuery, type UseQueryReturn } from "@vue/apollo-composable";
import { computed, onMounted, type Ref, watchEffect } from "vue";
import { graphql } from "@/model/generated/gql";
import {
  DocumentType,
  UploadState,
  type DocumentFilter,
  type UploadFilter,
} from "@/model/generated/graphql";
import { SearchOptionType, type TagSearchOption } from "@/services/tagService";

import { definePage } from "vue-router/auto";
import { ref } from "vue";
import DefaultLayout from "@/layouts/DefaultLayout.vue";
import DocumentFilterSettings from "@/components/documentFilterSettings/DocumentFilterSettings.vue";
import { useQueryResult } from "@/utils/ResultWrapper";
import { getCombinedNameString } from "@/utils/DataParsingService";
import DocumentDetail from "@/components/documentTable/DocumentDetail.vue";

const TAG = "DocumentAdministration";

const filterData = ref<DocumentFilter[]>([
  { documentType: [DocumentType.WrittenExam, DocumentType.WrittenMock] },
]);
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
  console.log("update");
  query.refetch({ count: itemsPerPage.value, filters: filterData.value });
});
query.start();

// static data

// filter refs
const selectedUploadStates: Ref<UploadState[]> = ref([]);
const selectedTags: Ref<TagSearchOption[]> = ref([]);

// builds filter from filter refs
const filters = computed<UploadFilter[]>(() => {
  const result: UploadFilter[] = [];
  const lectureIds = [
    ...new Set(
      selectedTags.value
        .filter(
          (x) =>
            x.type === SearchOptionType.Lecture ||
            x.type === SearchOptionType.LectureUnvalidated,
        )
        .map((x) => x.id),
    ),
  ];
  if (lectureIds.length !== 0) {
    result.push({ document: { lectureIds: lectureIds } });
  }
  const examinerIds = [
    ...new Set(
      selectedTags.value
        .filter(
          (x) =>
            x.type === SearchOptionType.Examiner ||
            x.type === SearchOptionType.ExaminerUnvalidated,
        )
        .map((x) => x.id),
    ),
  ];
  const facultyIds = [
    ...new Set(
      selectedTags.value.filter((x) => x.type === SearchOptionType.Faculty),
    ),
  ];
  if (examinerIds.length !== 0) {
    result.push({ document: { examinerIds: examinerIds } });
  }
  if (selectedUploadStates.value.length !== 0) {
    result.push({ state: selectedUploadStates.value });
  }
  facultyIds.forEach((faculty) => {
    result.push({ document: { faculty: faculty.id } });
  });
  return result;
});

// Set default filter after mount, so that the chips can update
onMounted(() => {
  selectedUploadStates.value = [UploadState.Pending];
});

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
