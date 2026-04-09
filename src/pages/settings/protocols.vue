<template>
  <FilePreviewLayout>
    <div id="protocol-filters">
      <DocumentFilterSettings
        :document-types="[
          DocumentType.OralExam,
          DocumentType.OralReexam,
          DocumentType.WrittenTranscript,
        ]"
        @filter-options="documentFilterdata = $event"
      >
        <template #append-chip-filters>
          <v-chip-group
            v-model="selectedUploadStates"
            multiple
            filter
            selected-class="text-primary"
            class="d-inline"
          >
            <v-chip
              v-for="uploadState in Object.values(UploadState)"
              :key="uploadState"
              hide-details
              :text="$t(UploadStateToLocalizationId[uploadState])"
              :prepend-icon="UploadStateToIcon[uploadState]"
              :value="uploadState"
              @click.stop
            />
          </v-chip-group>
        </template>
      </DocumentFilterSettings>
    </div>
    <v-data-table
      id="document-admin-table"
      v-model:items-per-page="itemsPerPage"
      v-model:expanded="expanded"
      :loading="$uploads.isQuerying"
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
      :items="uploads"
      :headers="headers"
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
            v-if="value.language in Object.keys(Language)"
            :language="Language[value.language as LanguageKeys]"
          />
          <LanguageIcon
            v-else-if="
              fromAPILanguageCode(value.language) in Object.keys(Language)
            "
            :language="
              Language[fromAPILanguageCode(value.language) as LanguageKeys]
            "
          />
          <RatingIcon
            v-if="value.rating !== Rating.Neutral"
            :rating="value.rating"
          />
        </v-row>
      </template>
      <!-- eslint-disable-next-line vue/valid-v-slot -->
      <template #item.state="{ item }">
        {{ item.state }}
      </template>
      <template #expanded-row="{ columns, item }">
        <tr>
          <td :colspan="columns.length">
            <!-- v-if="$auth.hasPermission(Permission.AccessDocumentMetadata)" -->
            <Suspense>
              <ProtocolDetail
                :upload-id="item.id"
                @update:state-change="
                  expanded = [];
                  $usePreview.preview(undefined);
                "
              />
            </Suspense>
          </td>
        </tr>
      </template>
      <template #bottom>
        <v-data-table-footer>
          <template v-if="$uploads.total" #prepend>
            <div>
              <span style="font-size: 1em">{{
                $t("documentSelection.totalAvailable")
              }}</span>
            </div>
            <div>
              <span class="ps-2 pe-6" style="font-size: 1em">{{
                $uploads.total
              }}</span>
            </div>
          </template>
        </v-data-table-footer>
      </template>
    </v-data-table>
  </FilePreviewLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, type Ref, watch, watchEffect } from "vue";
import ProtocolDetail from "@/components/protocolsAdministration/UploadDetail.vue";
import {
  DocumentType,
  Permission,
  Rating,
  UploadState,
  type DocumentFilter,
  type UploadFilter,
} from "@/model/generated/graphql";

import { definePage } from "vue-router/auto";
import { ref } from "vue";
import {
  UploadStateToIcon,
  UploadStateToLocalizationId,
} from "@/utils/UploadState";
import DocumentFilterSettings from "@/components/documentFilterSettings/DocumentFilterSettings.vue";
import FilePreviewLayout from "@/layouts/FilePreviewLayout.vue";
import {
  fromAPILanguageCode,
  Language,
  type LanguageKeys,
} from "@/utils/Locale";
import LanguageIcon from "@/components/iconsWithTooltip/LanguageIcon.vue";
import DocumentTypeIcon from "@/components/iconsWithTooltip/DocumentTypeIcon.vue";
import { getCombinedNameString } from "@/utils/DataParsingService";
import RatingIcon from "@/components/iconsWithTooltip/RatingIcon.vue";
import {
  useUploads,
  type UploadAdministrationOverviewData,
} from "@/stores/uploads";
import { storeToRefs } from "pinia";
import { useFilePreview } from "@/stores/filePreview";
import { useI18n } from "vue-i18n";
import { useAuth } from "@/stores/auth";

const _TAG = "UploadAdministration";

const $usePreview = useFilePreview();
const $uploads = useUploads();
const $auth = useAuth();

const { administrationOverviewData: uploads } = storeToRefs($uploads);
const documentFilterdata = ref<DocumentFilter[]>([]);
const itemsPerPage = ref<number>(10);

// filter refs
const selectedUploadStates: Ref<UploadState[]> = ref([]);
const expanded = ref([]);

// builds filter from filter refs
const filters = computed<UploadFilter[]>(() => {
  const result: UploadFilter[] = [];

  if (selectedUploadStates.value.length !== 0) {
    result.push({ state: selectedUploadStates.value });
  }

  if (documentFilterdata.value.length !== 0) {
    result.push(
      ...documentFilterdata.value.map((filter) => ({ document: filter })),
    );
  }

  return result;
});

watch([itemsPerPage, filters], () => {
  $uploads.refetch({ count: itemsPerPage.value, filters: filters.value });
});

onMounted(() => {
  selectedUploadStates.value = [UploadState.Pending];
});

const { t: $t } = useI18n();
const headers = computed(() => {
  const fields = [
    {
      title: $t("examAdministration._headings.#"),
      key: "index",
      sortable: false,
      value: (upload: UploadAdministrationOverviewData) => upload.id,
    },
    {
      title: "",
      key: "icons",
      sortable: false,
      value: (upload: UploadAdministrationOverviewData) => ({
        rating: upload.document.rating,
        type: upload.document.type,
        language: upload.document.language,
      }),
    },
    {
      title: $t("examAdministration._headings.semester"),
      key: "semester",
      value: (upload: UploadAdministrationOverviewData) =>
        upload.document.semester,
      sortable: false,
    },
    {
      title: $t("examAdministration._headings.lectures"),
      sortable: false,
      key: "lectures",
      value: (upload: UploadAdministrationOverviewData) =>
        getCombinedNameString(upload.document.lectures),
    },
    {
      title: $t("examAdministration._headings.examiners"),
      sortable: false,
      key: "examiner",
      value: (upload: UploadAdministrationOverviewData) =>
        getCombinedNameString(upload.document.examiners),
    },
    {
      title: $t("examAdministration._headings.state"),
      sortable: false,
      key: "state",
    },
  ];

  if ($auth[Permission.AccessUserData]) {
    fields.push({
      title: $t("examAdministration._headings.assignedUser"),
      key: "assignedUser",
      sortable: false,
      value: (item: UploadAdministrationOverviewData) =>
        item.assignedUser?.displayName ?? " &mdash; ",
    });
  }
  return fields;
});

definePage({
  meta: {
    access: async () => {
      // This is currently a restriction of the unplug-vue-router package
      // This will be resolved as stated in https://github.com/posva/unplugin-vue-router/issues/231
      const permissions = (await import("@/model/generated/graphql"))
        .Permission;
      return [permissions.UpdateUploads, permissions.UpdateData];
    },
  },
});
</script>
