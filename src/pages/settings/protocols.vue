<template>
  <DefaultLayout>
    <div id="protocol-filters">
      <v-autocomplete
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
      </v-autocomplete>
      <v-sheet rounded elevation="1" class="pa-4 mt-0 mb-4">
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
          />
        </v-chip-group>
      </v-sheet>
    </div>
    <v-expansion-panels>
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
    </v-expansion-panels>
  </DefaultLayout>
</template>

<script setup lang="ts">
import { useQuery } from "@vue/apollo-composable";
import { computed, onMounted, watch, type Ref, type ComputedRef } from "vue";
import ExpandableUploadBody from "@/components/protocolsAdministration/ExpandableUploadBody.vue";
import ProtocolDetail from "@/components/protocolsAdministration/UploadDetail.vue";
import { graphql } from "@/model/generated/gql";
import {
  Permission,
  UploadState,
  type UploadFilter,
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
import DefaultLayout from "@/layouts/DefaultLayout.vue";

definePage({
  meta: {
    access: async () => {
      // This is currently a restriction of the unplug-vue-router package
      // This will be resolved as stated in https://github.com/posva/unplugin-vue-router/issues/231
      const permissions = (await import("@/model/generated/graphql"))
        .Permission;
      return [permissions.ValidateData];
    },
  },
});

// query for static data
const { result: basicData } = useQuery(
  graphql(`
    query getProtocolBasicData {
      examiners(validated: null) {
        id
        displayName
        validated
      }
      lectures(validated: null) {
        id
        aliases
        displayName
        validated
      }
      faculties {
        id
        displayName
      }
    }
  `),
);

// static data
const uploads = computed(() => result.value?.uploads.results ?? []);
const examinerTags = computed(() =>
  getTagsFromExaminers(basicData.value?.examiners ?? []),
);
const lectureTags = computed(() =>
  getTagsFromLectures(basicData.value?.lectures ?? []),
);
const facultyTags = computed(() =>
  getTagsFromFaculties(basicData.value?.faculties ?? []),
);

// filter refs
const selectedUploadStates: Ref<UploadState[]> = ref([]);
const selectedTags: Ref<TagSearchOption[]> = ref([]);

const items: ComputedRef<TagSearchOption[]> = computed(() => [
  ...examinerTags.value,
  ...lectureTags.value,
  ...facultyTags.value,
]);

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

const { result, refetch } = useQuery(
  graphql(`
    query getProtocolsBaseData($filters: [UploadFilter!]!) {
      uploads(filters: $filters) {
        results {
          id
          created
          state
          tag
          depositAvailable
          document {
            type
            file
            downloadable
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
  { filters: filters.value },
);

watch(
  () => filters.value,
  () => {
    refetch({ filters: filters.value });
  },
);
// Set default filter after mount, so that the chips can update
onMounted(() => {
  selectedUploadStates.value = [UploadState.Pending];
});
</script>
