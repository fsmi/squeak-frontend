<template>
  <NuxtLayout>
    <div id="protocol-filters">
      <v-autocomplete
        ref="TagFilter"
        v-model="selectedItems"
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
        :filter-keys="[
          'raw.data.name',
          'raw.data.aliases',
          'raw.data.displayName',
        ]"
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
            v-if="item.raw.type === 'tag'"
            v-bind="props"
            :prepend-icon="getIconForTag(item.raw.data)"
            :title="item.raw.data.name"
            :subtitle="item.raw.data.aliases?.join(', ')"
          />
          <v-list-item
            v-if="item.raw.type === 'faculty'"
            v-bind="props"
            :prepend-icon="mdiOfficeBuilding"
            :title="item.raw.data.displayName"
          />
        </template>
        <template #chip="{ props, item }">
          <v-chip
            v-if="item.raw.type === 'tag'"
            v-bind="props"
            :color="getColorForTag(item.raw.data)"
            style="min-width: max-content"
          >
            <v-icon :icon="getIconForTag(item.raw.data)" />
            {{ item.raw.data.name }}
          </v-chip>
          <v-chip
            v-if="item.raw.type === 'faculty'"
            v-bind="props"
            style="min-width: max-content"
          >
            <v-icon :icon="mdiOfficeBuilding" />
            {{ item.raw.data.displayName }}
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
  </NuxtLayout>
</template>

<script setup lang="ts">
import { useState } from "#app";
import { mdiOfficeBuilding } from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { computed, onMounted, Ref, watch } from "vue";
import ExpandableUploadBody from "~/components/protocolsAdministration/ExpandableUploadBody.vue";
import ProtocolDetail from "~/components/protocolsAdministration/UploadDetail.vue";
import { graphql } from "~/model/generated/gql";
import {
  Faculty,
  Permission,
  UploadFilter,
  UploadState,
} from "~/model/generated/graphql";
import {
  getColorForTag,
  getIconForTag,
  getTagsFromExaminers,
  getTagsFromLectures,
  SearchOptionType,
  TagSearchOption,
} from "~/services/tagService";

definePageMeta({
  access: [Permission.ValidateData],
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
const faculties = computed(() => basicData.value?.faculties ?? []);

type ProtocolSearch =
  | {
      type: "tag";
      data: TagSearchOption;
    }
  | {
      type: "faculty";
      data: Faculty;
    };

// filter refs
const selectedUploadStates: Ref<UploadState[]> = useState(() => []);
const selectedItems: Ref<ProtocolSearch[]> = useState(() => []);
const selectedTags: Ref<TagSearchOption[]> = computed(() =>
  selectedItems.value
    .filter((search) => search.type === "tag")
    .map(({ data }) => data as TagSearchOption),
);
const selectedFaculties: ComputedRef<Faculty[]> = computed(() =>
  selectedItems.value
    .filter((search) => search.type === "faculty")
    .map(({ data }) => data as Faculty),
);

const items: ComputedRef<ProtocolSearch[]> = computed(() => {
  return [
    ...faculties.value.map((i) => {
      return { type: "faculty", data: i } as ProtocolSearch;
    }),
    ...lectureTags.value.map((i) => {
      return { type: "tag", data: i } as ProtocolSearch;
    }),
    ...examinerTags.value.map((i) => {
      return { type: "tag", data: i } as ProtocolSearch;
    }),
  ];
});

console.log(items);
watch(items, (value) => console.log(value));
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
  if (examinerIds.length !== 0) {
    result.push({ document: { examinerIds: examinerIds } });
  }
  if (selectedUploadStates.value.length !== 0) {
    result.push({ state: selectedUploadStates.value });
  }
  selectedFaculties.value.forEach((_faculty) =>
    result.push({ document: { faculty: _faculty.id } }),
  );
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
