<template>
  <v-row class="ma-0 pa-0">
    <v-col class="ma-0 pa-0" cols="12">
      <v-combobox
        ref="TagFilter"
        v-model="selectedTags"
        v-model:search="search"
        variant="outlined"
        :label="
          $t(
            'documentSelection.documentFilterSettings.documentFilterComboboxPlaceholder',
          )
        "
        chips
        closable-chips
        :hide-no-data="false"
        hide-selected
        no-filter
        multiple
        return-object
        :loading="loading"
        :items="filteredTags"
        :autofocus="autofocus"
        :menu-props="{ closeOnContentClick: true }"
        @update:model-value="
          (event) => {
            const facultyEntries = event.filter(
              ({ type, value }) =>
                type === 'tag' && value.type === SearchOptionType.Faculty,
            );
            if (facultyEntries.length > 1) {
              const currentFacultyIndex = selectedTags.findIndex(
                ({ type, value }) =>
                  type === 'tag' && value.type === SearchOptionType.Faculty,
              );
              event.splice(currentFacultyIndex, 1);
            }
            emitFilterValues();
            search = '';
          }
        "
      >
        <template v-if="$auth[Permission.AccessDocumentMetadata]" #no-data>
          <v-list-item v-if="!search.startsWith(':')">
            <v-list-item-title>
              {{ $t("documentSelection.documentFilterSettings.nodata") }}
              <strong>{{ search }}</strong>
            </v-list-item-title>
          </v-list-item>
          <v-list-item
            v-for="filterResult in metadataQuickFilter(search, {
              data: { metadata: metadatas },
              prefix: METADATA_QUICKFILTER_PREFIX,
              separator: METADATA_QUICKFILTER_SEPARATOR,
            }) ?? []"
            v-else
            :key="filterResult.display.filter"
            @click="
              handleMetadataQuickFilter(filterResult);
              // @ts-ignore
              $refs.TagFilter.focus();
            "
          >
            <v-list-item-title v-if="filterResult && filterResult.display.desc">
              {{
                filterResult.display.desc.type === "literal"
                  ? filterResult.display.desc.label
                  : $t(filterResult.display.desc.label)
              }}
            </v-list-item-title>
            <v-list-item-subtitle v-if="filterResult">
              {{ filterResult.display.filter }}
            </v-list-item-subtitle>
            <v-list-item-title v-else>
              {{ $t("documentSelection.documentFilterSettings.noquickfilter") }}
              <strong>{{ search }}</strong>
            </v-list-item-title>
          </v-list-item>
        </template>
        <!-- TODO: 
          Somehow this custom item implementation triggers a resize-observer loop...
          Just removing anything does not work.
        -->
        <template #item="{ props: _props, item }">
          <v-list-item
            v-if="item.raw.type === 'tag'"
            v-bind="_props"
            :prepend-icon="getIconForTag(item.raw.value)"
            :title="item.raw.value.name"
            :subtitle="item.raw.value.aliases?.join(', ')"
          />
        </template>
        <template #chip="{ props: _props, item }">
          <v-chip
            v-if="item.raw.type === 'tag'"
            v-bind="_props"
            :color="getColorForTag(item.raw.value)"
            style="min-width: max-content"
          >
            <v-icon :icon="getIconForTag(item.raw.value)" />
            {{
              item.raw.value.name.length > maxLectureChipLength
                ? item.raw.value.name.substring(0, maxLectureChipLength - 3) +
                  "&#8230;"
                : item.raw.value.name
            }}
            {{}}
          </v-chip>
          <v-chip v-else v-bind="props" style="min-width: max-content">
            <v-icon :icon="mdiFilter" />
            {{ item.raw.str }}
          </v-chip>
        </template>
      </v-combobox>
      <v-expansion-panels>
        <v-expansion-panel elevation="1">
          <v-expansion-panel-title
            :ripple="selectedDocTypes.length !== 0"
            :class="{ 'not-clickable': selectedDocTypes.length === 0 }"
            :readonly="selectedDocTypes.length === 0"
          >
            <template #actions="{ expanded }">
              <v-icon
                v-if="metadataFilterAvailable.length > 0"
                class="animate"
                :icon="mdiChevronDown"
                :class="expanded ? 'rotate' : ''"
              />
            </template>
            <div>
              <!-- @vue-ignore type of this event is always known -->
              <v-chip-group
                filter
                column
                class="d-inline wrap-chips"
                @update:model-value="
                  (event: TagSearchOption) => {
                    const currentFacultyIndex = selectedTags.findIndex(
                      ({ type, value }) =>
                        type === 'tag' &&
                        value.type === SearchOptionType.Faculty,
                    );
                    if (currentFacultyIndex >= 0) {
                      selectedTags.splice(currentFacultyIndex, 1);
                    }
                    if (!!event) {
                      selectedTags.push({ type: 'tag', value: event });
                    }
                    emitFilterValues();
                  }
                "
              >
                <v-chip
                  v-for="faculty in tags
                    .filter(
                      ({ type, value }) =>
                        type === 'tag' &&
                        value.type === SearchOptionType.Faculty,
                    )
                    .map(({ value }) => value as TagSearchOption)"
                  :key="faculty.id"
                  hide-details
                  :text="$t(`faculties.${faculty.name.toLowerCase()}`)"
                  :prepend-icon="mdiOfficeBuilding"
                  :value="faculty"
                  @click.stop
                />
              </v-chip-group>
              <v-chip-group
                v-model="selectedLanguage"
                multiple
                column
                filter
                class="d-inline wrap-chips"
                @update:model-value="emitFilterValues()"
              >
                <v-chip
                  v-for="[key, language] in Object.entries(Language)"
                  :key="key"
                  class="ps-2"
                  hide-details
                  :text="language.translation"
                  :value="key"
                  @click.stop
                >
                  <template #prepend>
                    <span class="me-2 ms-0" style="padding-left: -4px">{{
                      language.icon
                    }}</span>
                  </template>
                </v-chip>
              </v-chip-group>
              <v-chip-group
                v-model="selectedDocTypes"
                multiple
                filter
                column
                class="d-inline wrap-chips"
                @update:model-value="emitFilterValues()"
              >
                <v-chip
                  v-for="docType in documentTypes ??
                  Object.values(DocumentType)"
                  :key="docType"
                  hide-details
                  :text="$t(DocumentTypeToLocalizationId[docType])"
                  :prepend-icon="DocumentTypeToIcon[docType]"
                  :value="docType"
                  @click.stop
                />
              </v-chip-group>
              <v-chip-group
                v-model="selectedOtherFilters"
                multiple
                filter
                column
                class="d-inline"
                @update:model-value="emitFilterValues()"
              >
                <v-chip
                  v-if="$auth[Permission.QueryNonPublicDocuments]"
                  key="hidden"
                  :value="OtherFilters.ShowHidden"
                  hide-details
                  :prepend-icon="mdiEyeOff"
                  :text="
                    $t(
                      'documentSelection.documentFilterSettings.hiddenDocumentsLabel',
                    )
                  "
                  @click.stop
                ></v-chip>
                <v-chip
                  key="downloadable"
                  :value="OtherFilters.OnlyDownloadable"
                  column
                  hide-details
                  :prepend-icon="mdiDownload"
                  :text="
                    $t(
                      'documentSelection.documentFilterSettings.downloadableDocumentsLabel',
                    )
                  "
                  @click.stop
                />
                <v-chip
                  key="excellent"
                  :value="OtherFilters.OnlyExcellent"
                  column
                  hide-details
                  :prepend-icon="mdiSeal"
                  :text="
                    $t(
                      'documentSelection.documentFilterSettings.ratingExcellentLabel',
                    )
                  "
                  @click.stop
                />
              </v-chip-group>
              <v-chip-group
                v-if="
                  selectedDocTypes.includes(DocumentType.WrittenExam) ||
                  selectedDocTypes.includes(DocumentType.WrittenMock)
                "
                v-model="selectedSolutionFilters"
                multiple
                column
                filter
                class="d-inline wrap-chips"
                @update:model-value="emitFilterValues()"
              >
                <v-chip
                  v-for="solution in [
                    SolutionType.Unofficial,
                    SolutionType.Official,
                  ]"
                  :key="solution"
                  :value="solution"
                  hide-details
                  :prepend-icon="SolutionTypeToIcon[solution]"
                  :text="$t(SolutionTypeToLocalizationId[solution])"
                  @click.stop
                />
              </v-chip-group>
              <slot
                name="append-chip-filters"
                :update="
                  (filters: DocumentFilter[]) => {
                    selectedAdditionalFilters = filters;
                    emitFilterValues();
                  }
                "
              />
            </div>
          </v-expansion-panel-title>
          <v-expansion-panel-text
            v-if="
              metadataFilterAvailable &&
              $auth[Permission.AccessDocumentMetadata]
            "
          >
            <FilterMetadata :metadata="selectedDocTypeMetadata" />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import {
  mdiChevronDown,
  mdiDownload,
  mdiEyeOff,
  mdiFilter,
  mdiOfficeBuilding,
  mdiSeal,
} from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { computed, ref, type Ref } from "vue";
import { graphql } from "@/model/generated";
import {
  DocumentType,
  Permission,
  Rating,
  type DocumentFilter,
  SolutionType,
} from "@/model/generated/graphql";
import {
  SearchOptionType,
  getColorForTag,
  getIconForTag,
  getTagsFromData,
  type TagSearchOption,
} from "@/services/tagService";
import {
  DocumentTypeToIcon,
  DocumentTypeToLocalizationId,
  type PerDocument,
} from "@/utils/DocumentType";
import {
  useMetadataFilter,
  type DocumentMetadataFilter,
} from "@/stores/metadataFilter";
import {
  isValidFilterValue,
  type FilterValue,
  type Metadata,
} from "@/utils/MetadataOperation";
import { metadataQuickFilter } from "@/utils/MetadataQuickFilter";
import type { QFSuggestion } from "@/utils/QuickFilter";
import FilterMetadata from "../metadataFilter/FilterMetadata.vue";
import type { ComputedRef } from "vue";
import { useAuth } from "@/stores/auth";
import {
  SolutionTypeToIcon,
  SolutionTypeToLocalizationId,
} from "@/utils/SolutionType";
import { useMetadata } from "@/stores/metadata";
import { Language, toAPILanguageCode, type LanguageKeys } from "@/utils/Locale";
import { maxLectureChipLength } from "@/config/constants.js";

// Use a worker to search.
// We expect some time to pass for a single search (we have >1k tags at this point)
// and as we also want to search for an alias (easily multiplying the tags of lectures)
// we better use a worker to keep the main thread running.
// Is a little bit more cumbersome (e.g. import the worker-url directly)
// and we need to define the types of the worker ourselves (see src/types/fuse-worker.d.ts)
// but in the end worthwile and desirable.
// Especially on mobile.
// TODO: enable as soon as nginx correctly configured.
// import { FuseWorker } from "fuse.js/worker";
// import workerUrl from "fuse.js/worker-script?url";
import Fuse from "fuse.js";
import { computedAsync } from "@vueuse/core";

const METADATA_QUICKFILTER_SEPARATOR = ":";
const METADATA_QUICKFILTER_PREFIX = ":";

const $auth = useAuth();

const props = defineProps<{
  documentTypes?: DocumentType[];
  autofocus?: boolean;
}>();

const search = ref("");
//TODO The typing should be derived from gql when the backend names are updated
const emit = defineEmits<{
  (e: "filterOptions", filter: DocumentFilter[]): void;
  (e: "manualFiltered", filtered: boolean): void;
}>();
const TagQuery = graphql(`
  query tagData($validatedFilter: Boolean) {
    examiners(validated: $validatedFilter) {
      id
      displayName
      validated
    }
    lectures(validated: $validatedFilter) {
      id
      displayName
      aliases
      validated
    }
    faculties {
      id
      displayName
    }
  }
`);
const emitFilterValues = () => {
  const result: DocumentFilter[] = [];
  const tags = selectedTags.value
    .map((tag) => (tag.type === "tag" ? tag.value : undefined))
    .filter((tag): tag is TagSearchOption => !!tag);
  const metaQuickFilter = selectedTags.value
    .map((tag) => (tag.type === "metadata" ? tag.value : undefined))
    .filter((tag): tag is FilterValue<Metadata> => !!tag)
    .map((filter) => filter.operation.toDocumentFilter(filter.metadata))
    .filter((filter) => filter.state === "Success")
    .map((filter) => filter.result as DocumentFilter);
  const lectureIds = [
    ...new Set(
      tags.filter((x) => x.type === SearchOptionType.Lecture).map((x) => x.id),
    ),
  ];
  if (lectureIds.length !== 0) {
    result.push({ lectureIds: lectureIds });
  }
  const examinerIds = [
    ...new Set(
      tags.filter((x) => x.type === SearchOptionType.Examiner).map((x) => x.id),
    ),
  ];
  const faculty = tags.find(({ type }) => type === SearchOptionType.Faculty);
  if (faculty !== undefined) {
    result.push({ faculty: faculty.id });
  }
  if (examinerIds.length !== 0) {
    result.push({ examinerIds: examinerIds });
  }
  if (selectedLanguage.value.length !== 0) {
    result.push({
      language: selectedLanguage.value.map((l) =>
        toAPILanguageCode(l as LanguageKeys),
      ),
    });
  }
  if (selectedDocTypes.value.length !== 0) {
    result.push({ documentType: selectedDocTypes.value });
  }
  if (!selectedOtherFilters.value.includes(OtherFilters.ShowHidden)) {
    result.push({ public: true });
  }
  if (selectedOtherFilters.value.includes(OtherFilters.OnlyDownloadable)) {
    result.push({ downloadable: true });
  }
  if (selectedOtherFilters.value.includes(OtherFilters.OnlyExcellent)) {
    result.push({ rating: [Rating.Excellent] });
  }
  if (selectedSolutionFilters.value.length !== 0) {
    result.push({ writtenSolutionType: selectedSolutionFilters.value });
  }
  if (
    selectedMetadataFilter.value &&
    $auth[Permission.AccessDocumentMetadata]
  ) {
    const metadataFilter = metadataToDocumentFilter(
      selectedMetadataFilter.value,
    );
    if (metadataFilter.length > 0) {
      result.push(...metadataFilter);
    }
  }
  if (metaQuickFilter.length > 0) {
    result.push(...metaQuickFilter);
  }
  if (selectedAdditionalFilters.value.length !== 0) {
    result.push(...selectedAdditionalFilters.value);
  }
  emit("filterOptions", result);
  emit("manualFiltered", lectureIds.length > 0);
};

const metadatas: ComputedRef<Partial<PerDocument<Metadata[]>>> = computed(
  () => {
    if (!$auth[Permission.AccessDocumentMetadata]) {
      return {};
    }
    return Object.entries(useMetadata().metadatas).reduce(
      (acc, [documentType, metadata]) => {
        return {
          ...acc,
          [documentType]: metadata,
        };
      },
      {},
    );
  },
);

const { result, loading } = useQuery(TagQuery, {
  // null -> no filter applied
  validatedFilter: $auth.isAuthenticated ? null : true,
});
const tags: ComputedRef<MetadataTagSearchOption[]> = computed(() =>
  result.value
    ? getTagsFromData(result.value).map((t) => {
        return {
          type: "tag",
          value: t,
        };
      })
    : [],
);

const fuzzyTagSearchData = computed(
  () =>
    new Fuse(
      tags.value,
      {
        shouldSort: true,
        isCaseSensitive: false,
        useExtendedSearch: true,
        threshold: 0.4,
        ignoreDiacritics: true,
        keys: ["value.name", "value.aliases"],
      },
      // { workerUrl },
    ),
);

const filteredTags = computedAsync(async () => {
  if (search.value.startsWith(METADATA_QUICKFILTER_PREFIX)) {
    return [];
  }
  const data = (await fuzzyTagSearchData.value.search(search.value)).map(
    (result) => result.item,
  );
  return data;
}, tags.value);

const selectedDocTypes = defineModel<DocumentType[]>("selectedDocTypes", {
  default: [],
});
if (props.documentTypes !== undefined) {
  selectedDocTypes.value = props.documentTypes;
}
const metadataFilterAvailable = computed(() =>
  selectedDocTypes.value.filter(
    (type) => (metadatas.value[type]?.length ?? 0) > 0,
  ),
);

const selectedSolutionFilters = defineModel<SolutionType[]>(
  "selectedSolutionTypes",
  { default: [] },
);
const selectedLanguage = defineModel<string[]>("selectedLanguages", {
  default: [],
});
const selectedAdditionalFilters = ref<DocumentFilter[]>([]);

type MetadataTagSearchOption =
  | {
      type: "tag";
      value: TagSearchOption;
    }
  | {
      type: "metadata";
      str: string;
      value: FilterValue<Omit<Metadata, "optional">>;
    };
const selectedTags: Ref<MetadataTagSearchOption[]> = ref([]);

const selectedOtherFilters = defineModel<OtherFilters[]>(
  "selectedOtherFilters",
  { default: [] },
);

const selectedMetadataFilter = ref(useMetadataFilter().filters);
useMetadataFilter().$subscribe((_, { filters }) => {
  selectedMetadataFilter.value = filters;
  emitFilterValues();
});

const selectedDocTypeMetadata = computed(() =>
  metadataFilterAvailable.value.reduce(
    (acc, documentType) => {
      return {
        ...acc,
        [documentType]: metadatas.value[documentType],
      };
    },
    {} as PerDocument<Metadata[]>,
  ),
);

const metadataToDocumentFilter: (
  metadata: DocumentMetadataFilter,
) => DocumentFilter[] = (metadata) => {
  return Object.entries(metadata).flatMap(([document, value]) => {
    return Object.values(value)
      .filter(isValidFilterValue)
      .flatMap(({ operation, metadata }) =>
        operation.toDocumentFilter(metadata),
      )
      .filter((result) => result.state === "Success")
      .map((result) => result.result as DocumentFilter);
  });
};

const handleMetadataQuickFilter = (
  value: QFSuggestion<FilterValue<Omit<Metadata, "optional">>> | undefined,
) => {
  if (value) {
    if (value.state === "fulfilled" && value.data) {
      selectedTags.value.push({
        type: "metadata",
        str: value.display.filter,
        value: value.data,
      });
      emitFilterValues();
      search.value = "";
    } else {
      search.value = value.display.filter;
    }
  }
};
</script>

<script lang="ts">
export type DocumentFilterByType = {
  type: DocumentType;
  filters: DocumentFilter[];
};
export enum OtherFilters {
  OnlyDownloadable = "OnlyDownloadable",
  OnlyExcellent = "OnlyExcellent",
  ShowHidden = "ShowHidden",
}
</script>
<style lang="scss">
.not-clickable {
  cursor: default !important;

  & .v-expansion-panel-title__overlay {
    opacity: 0 !important;
  }
}
.wrap-chips .v-slide-group__content {
  flex-flow: wrap;
  flex: 1 0;
}
</style>
