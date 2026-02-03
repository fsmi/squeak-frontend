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
      <!-- <v-autocomplete
        ref="TagFilter"
        v-model="selectedTags"
        variant="outlined"
        :label="
          $t(
            'protocolAdministration.protocolOverview.protocolSearchPlaceHolder',
          )
        "
        chips
        closable-chips
        item-title="name"
        item-value="id"
        multiple
        :filter-keys="['raw.name', 'raw.aliases']"
        return-object
        :items="items"
        :menu-props="{ closeOnContentClick: true }"
        @update:model-value="
          () => {
            //@ts-ignore
            $refs.TagFilter.search = '';
          }
        "
      >
        <template #item="{ props, item }">
          <v-list-item
            v-bind="props"
            :prepend-icon="getIconForTag(item.raw)"
            :title="item.raw.name"
            :subtitle="item.raw.aliases?.join(', ')"
          />
        </template>
        <template #chip="{ props, item }">
          <v-chip
            v-bind="props"
            :color="getColorForTag(item.raw)"
            style="min-width: max-content"
          >
            <v-icon :icon="getIconForTag(item.raw)" />
            {{ item.raw.name }}
          </v-chip>
        </template>
      </v-autocomplete> -->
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
      :items="uploads"
      @update:expanded="(item) => fetch(item[0])"
      :headers="[
        {
          title: $t('examAdministration._headings.#'),
          key: 'index',
          sortable: false,
          value: (upload: UploadQueryResults) => upload.id,
        },
        {
          title: '',
          key: 'icons',
          sortable: false,
          value: (upload: UploadQueryResults) => ({
            rating: upload.document.rating,
            type: upload.document.type,
            language: upload.document.language,
          }),
        },
        {
          title: $t('examAdministration._headings.semester'),
          key: 'semester',
          value: (upload) => upload.document.semester,
          sortable: false,
        },
        {
          title: $t('examAdministration._headings.lectures'),
          sortable: false,
          key: 'lectures',
          value: (upload: UploadQueryResults) =>
            getCombinedNameString(upload.document.lectures),
        },
        {
          title: $t('examAdministration._headings.examiners'),
          sortable: false,
          key: 'examiner',
          value: (upload: UploadQueryResults) =>
            getCombinedNameString(upload.document.examiners),
        },
        {
          title: $t('examAdministration._headings.state'),
          sortable: false,
          key: 'state',
        },
        {
          title: $t('examAdministration._headings.assignedUser'),
          key: 'assignedUser',
          sortable: false,
          value: (item: UploadQueryResults) =>
            item.assignedUser?.displayName ?? ' &mdash; ',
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
            <template v-if="model">
              <ProtocolDetail
                :upload="model"
                @update:state-change="fetch(item.id)"
              />
            </template>
            <!-- @update:state-change="() => refetch({ filters })" -->
            <!-- <DocumentDetail :document-id="item.id" edit /> -->
          </td>
        </tr>
      </template>
    </v-data-table>
    <!-- <v-expansion-panels>
      <expandable-upload-body
        v-for="(upload, index) in uploads"
        :key="upload.id"
        :upload="upload"
        :index="index + 1"
      >
        <ProtocolDetail
          :upload-id="upload.id"
          :lecture-tags="lectureTags"
          :examiner-tags="examinerTags"
          @update:state-change="() => refetch({ filters })"
        />
      </expandable-upload-body>
    </v-expansion-panels> -->
  </FilePreviewLayout>
</template>

<script setup lang="ts">
import { useQuery, type UseQueryReturn } from "@vue/apollo-composable";
import {
  computed,
  onMounted,
  watch,
  type Ref,
  type ComputedRef,
  watchEffect,
} from "vue";
import ExpandableUploadBody from "@/components/protocolsAdministration/ExpandableUploadBody.vue";
import ProtocolDetail from "@/components/protocolsAdministration/UploadDetail.vue";
import { graphql } from "@/model/generated/gql";
import {
  DocumentType,
  Rating,
  UploadState,
  type DocumentFilter,
  type DocumentUpload,
  type UploadFilter,
  type WrittenExam,
} from "@/model/generated/graphql";
import {
  SearchOptionType,
  getColorForTag,
  getIconForTag,
  getTagsFromExaminers,
  getTagsFromFaculty as getTagsFromFaculties,
  getTagsFromLectures,
  type TagSearchOption,
} from "@/services/tagService";

import { definePage } from "vue-router/auto";
import { ref } from "vue";
import {
  UploadStateToIcon,
  UploadStateToLocalizationId,
} from "@/utils/UploadState";
import DocumentFilterSettings from "@/components/documentFilterSettings/DocumentFilterSettings.vue";
import FilePreviewLayout from "@/layouts/FilePreviewLayout.vue";
import { useQueryResult } from "@/utils/ResultWrapper";
import {
  fromAPILanguageCode,
  Language,
  toAPILanguageCode,
  type LanguageKeys,
} from "@/utils/Locale";
import LanguageIcon from "@/components/iconsWithTooltip/LanguageIcon.vue";
import DocumentTypeIcon from "@/components/iconsWithTooltip/DocumentTypeIcon.vue";
import SolutionTypeIcon from "@/components/iconsWithTooltip/SolutionTypeIcon.vue";
import { getCombinedNameString } from "@/utils/DataParsingService";
import RatingIcon from "@/components/iconsWithTooltip/RatingIcon.vue";
import { useFilePreview } from "@/stores/filePreview";
import { useQueryV, type GraphqlResponseType } from "@/utils/Apollo";
import { useToasts } from "@/stores/toasts";
import type { TypedDocumentNode } from "@apollo/client";

const TAG = "UploadAdministration";
const documentFilterdata = ref<DocumentFilter[]>([]);
const filterData = ref<UploadFilter[]>([]);
const itemsPerPage = ref<number>(10);

const query = useQuery(
  graphql(`
    query fetchProtocolDataForAdministration(
      $filters: [UploadFilter!]!
      $count: Int!
    ) {
      uploads(count: $count, cursor: null, filters: $filters) {
        results {
          id
          created
          state
          tag
          depositAvailable
          assignedUser {
            username
            displayName
          }
          document {
            type
            file
            downloadable
            semester
            rating
            language
            lectures {
              displayName
              validated
            }
            examiners {
              displayName
              validated
            }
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

type UploadQueryResults = (typeof query extends UseQueryReturn<
  infer T,
  infer _B
>
  ? T
  : never)["uploads"]["results"][0];
const uploads = ref<UploadQueryResults[]>([]);

useQueryResult(
  query,
  (data) => {
    if (data.uploads.results) {
      console.log("reload", data);
      uploads.value = [...data.uploads.results];
      info(TAG, `Successfully fetched document data`);
    } else {
      error(TAG, `failed to fetch document data`, { err: data });
    }
  },
  false,
);
query.start();

// filter refs
const selectedUploadStates: Ref<UploadState[]> = ref([]);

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

watchEffect(() => {
  query.refetch({ count: itemsPerPage.value, filters: filters.value });
});

// const { result, refetch } = useQuery(
//   graphql(`
//     query getProtocolsBaseData($filters: [UploadFilter!]!) {
//       uploads(filters: $filters) {
//         results {
//           id
//           created
//           state
//           tag
//           depositAvailable
//           document {
//             type
//             file
//             downloadable
//             lectures {
//               displayName
//               validated
//             }
//             examiners {
//               displayName
//               validated
//             }
//           }
//         }
//       }
//     }
//   `),
//   { filters: filters.value },
// );

// watch(
//   () => filters.value,
//   () => {
//     refetch({ filters: filters.value });
//   },
// );
// Set default filter after mount, so that the chips can update

const $file = useFilePreview();

const uploadId = ref<string>();
const model = ref<UploadDetailData>();
const fetch = (id?: UploadDetailData["id"]) => {
  if (id !== undefined) {
    uploadId.value = id;
  }
  console.log("received update", id, uploadId);
  if (uploadId.value !== undefined) {
    const query = useQueryV(singleQuery, { uploadId: uploadId.value });
    useQueryResult(
      query,
      (data) => {
        if (
          data.uploadsById.length === 1 &&
          data.uploadsById[0]!.id === uploadId.value
        ) {
          info(TAG, `Successfully fetched document data`);
          model.value = { ...data.uploadsById[0]! } as DocumentUpload;
          const index = uploads.value.findIndex(
            ({ id }) => id === model.value!.id,
          );
          uploads.value[index] = { ...model.value! } as DocumentUpload;
          uploads.value = [...uploads.value];
          console.log("updating", index);
          // query.refetch();
          $file.preview(model.value!.document.file);
        } else {
          error(TAG, `failed to fetch document data`, { err: data });
          useToasts().error(`Failed to fetch document`);
        }
      },
      false,
    );
  }
};
watch(uploadId, fetch);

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
      return [permissions.UpdateUploads];
    },
  },
});
</script>
<script lang="ts">
const singleQuery = graphql(`
  query getUploadDetail($uploadId: UploadId!) {
    uploadsById(ids: [$uploadId]) {
      tag
      id
      state
      created
      depositAvailable
      rewardAvailable
      assignedUser {
        username
        displayName
      }
      deposit {
        id
      }
      document {
        id
        date
        numPages
        type
        public
        publicComment
        rating
        internalComment
        semester
        file
        language
        downloadable
        examiners {
          displayName
          id
        }
        lectures {
          displayName
          id
        }
      }
    }
  }
`);
type Data = (typeof singleQuery extends TypedDocumentNode<infer T, infer _U>
  ? T
  : never)["uploadsById"][0];
export type UploadDetailData = Data extends infer T
  ? T extends null
    ? never
    : T
  : never;
</script>
