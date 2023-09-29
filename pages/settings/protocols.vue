<template>
  <NuxtLayout>
    <div id="protocol-filters">
      <v-chip-group
        v-model="selectedFaculties"
        multiple
        filter
        selected-class="text-primary"
        class="d-inline"
      >
        <v-chip
          v-for="faculty in Object.values(faculties)"
          :key="faculty.id"
          hide-details
          :text="faculty.displayName"
          :value="faculty.id"
        />
      </v-chip-group>
      <v-autocomplete
        ref="TagFilter"
        v-model="selectedTags"
        variant="outlined"
        :label="
          $t(
            'documentSelection.documentFilterSettings.documentFilterComboboxPlaceholder',
          )
        "
        chips
        closable-chips
        item-title="name"
        item-value="id"
        multiple
        :filter-keys="['value.name', 'value.aliases']"
        return-object
        :items="[...lectureTags, ...examinerTags]"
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

// filter refs
const selectedUploadStates: Ref<UploadState[]> = useState(() => []);
const selectedTags: Ref<TagSearchOption[]> = useState(() => []);
const selectedFaculties: Ref<Faculty["id"][]> = useState(() => []);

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
  selectedFaculties.value.forEach((facultyId) =>
    result.push({ document: { faculty: facultyId } }),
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
