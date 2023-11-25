<template>
  <ClientOnly>
    <v-form>
      <v-autocomplete
        v-if="!loading"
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
        :filter-keys="[
          'raw.name',
          'raw.aliases',
          'value.name',
          'value.aliases',
        ]"
        return-object
        :items="tags"
        :menu-props="{ closeOnContentClick: true }"
        @update:model-value="
          (event) => {
            emitFilterValues();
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
      <v-expansion-panels>
        <v-expansion-panel>
          <v-expansion-panel-title>
            <template #actions="{ expanded }">
              <v-icon
                v-if="selectedDocTypes.length > 0"
                class="animate"
                :icon="mdiChevronDown"
                :class="expanded ? 'rotate' : ''"
              />
            </template>
            <div>
              <v-chip-group
                v-model="selectedDocTypes"
                multiple
                filter
                selected-class="text-primary"
                class="d-inline"
                @update:model-value="emitFilterValues()"
              >
                <v-chip
                  v-for="docType in Object.values(DocumentType)"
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
                selected-class="text-primary"
                class="d-inline"
                @update:model-value="emitFilterValues()"
              >
                <v-chip
                  v-if="$auth.hasPermission(Permission.QueryNonPublicDocuments)"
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
            </div>
          </v-expansion-panel-title>
          <v-expansion-panel-text v-if="selectedDocTypes.length > 0">
            <FilterMetadata
              :filters="selectedMetadataFilter"
              :metadata="selectedDocTypeMetadata"
              @update:metadata="
                selectedMetadataFilter = $event;
                emitFilterValues();
              "
            />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-form>
  </ClientOnly>
</template>

<script setup lang="ts">
import { mdiChevronDown, mdiDownload, mdiEyeOff, mdiSeal } from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { Ref, computed, ref } from "vue";
import { graphql } from "~/model/generated";
import {
  DocumentFilter,
  DocumentType,
  Permission,
  Rating,
} from "~/model/generated/graphql";
import {
  SearchOptionType,
  TagSearchOption,
  getColorForTag,
  getIconForTag,
  getTagsFromData,
} from "~/services/tagService";
import {
  DocumentTypeToIcon,
  DocumentTypeToLocalizationId,
} from "~/utils/DocumentType";
import { DocumentMetadataFilter } from "~/utils/MetadataFilter";
import { FilterValue, Metadata } from "~/utils/MetadataOperation";
import FilterMetadata, { DocumentTypeMetadata } from "../metadataFilter/FilterMetadata.vue";
const { $useMetadata } = useNuxtApp();

enum OtherFilters {
  OnlyDownloadable = "OnlyDownloadable",
  OnlyExcellent = "OnlyExcellent",
  ShowHidden = "ShowHidden",
}
//TODO The typing should be derived from gql when the backend names are updated
const emit = defineEmits<{
  (e: "filterOptions", filter: DocumentFilter[]): void;
}>();
const TagQuery = graphql(`
  query tagData {
    examiners {
      id
      displayName
      validated
    }
    lectures {
      id
      displayName
      aliases
      validated
    }
  }
`);
const emitFilterValues = () => {
  const result: DocumentFilter[] = [];
  const lectureIds = [
    ...new Set(
      selectedTags.value
        .filter((x) => x.type === SearchOptionType.Lecture)
        .map((x) => x.id),
    ),
  ];
  if (lectureIds.length !== 0) {
    result.push({ lectureIds: lectureIds });
  }
  const examinerIds = [
    ...new Set(
      selectedTags.value
        .filter((x) => x.type === SearchOptionType.Examiner)
        .map((x) => x.id),
    ),
  ];
  if (examinerIds.length !== 0) {
    result.push({ examinerIds: examinerIds });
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
  if (!!selectedMetadataFilter.value) {
    const metadataFilter = metadataToDocumentFilter(
      selectedMetadataFilter.value,
    );
    if (metadataFilter.length > 0) {
      result.push(...metadataFilter);
    }
  }
  emit("filterOptions", result);
};

const { result, loading } = useQuery(TagQuery);
const tags = computed(() =>
  result.value ? getTagsFromData(result.value) : [],
);
const selectedDocTypes: Ref<DocumentType[]> = ref([]);
const selectedTags: Ref<TagSearchOption[]> = ref([]);

const selectedOtherFilters: Ref<OtherFilters[]> = ref([]);

const selectedMetadataFilter = ref<DocumentMetadataFilter | undefined>(
  undefined,
);
const metadataQueries = Object.values(DocumentType).map((documentType) => {
  return {
    documentType,
    ...$useMetadata.get(documentType),
  };
});
const metadatas: ComputedRef<{[key in DocumentType]?: Metadata}> = computed(() => {
  return metadataQueries.reduce(
  (acc, { documentType, metadata, loading }) => {
    console.log(documentType, loading)
    return {
      ...acc,
      [documentType]: metadata.effect.run()
    }
  },
  {},
);
})
const selectedDocTypeMetadata = computed(() =>
  selectedDocTypes.value
    .reduce(
      (acc, documentType) => {
        return {
          ...acc,
          [documentType]: metadatas.value[documentType]
        }
      },
      {},
    ),
);
watch(selectedDocTypeMetadata, (value) => console.log("metad", value))

const metadataToDocumentFilter: (
  metadata: DocumentMetadataFilter,
) => DocumentFilter[] = (metadata) => {
  return Object.entries(metadata).flatMap(([document, value]) => {
    return Object.values(value)
      .filter(isValidFilterValue)
      .flatMap(({ operation, metadata }) => operation.toDocumentFilter(metadata))
      .filter((result) => result.state === "Success")
      .map((result) => result.result as DocumentFilter);
  });
};
</script>

<script lang="ts">
export type DocumentFilterByType = {
  type: DocumentType;
  filters: DocumentFilter[];
};
</script>
