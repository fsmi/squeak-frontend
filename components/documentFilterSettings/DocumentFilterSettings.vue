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
            'documentSelection.documentFilterSettings.documentFilterComboboxPlaceholder'
          )
        "
        chips
        closable-chips
        item-title="name"
        item-value="id"
        multiple
        :filter-keys="['value.name', 'value.aliases']"
        return-object
        :items="tags"
        :menu-props="{ closeOnContentClick: true }"
        @update:model-value="
          () => {
            emitFilterValues();
            //@ts-ignore
            $refs.TagFilter.search = '';
          }
        "
      >
        <template #item="{ props, item }">
          <v-list-item
            v-bind="props"
            :prepend-icon="getIcon(item.raw)"
            :title="item.raw.name"
            :subtitle="item.raw.aliases?.join(', ')"
          />
        </template>
        <template #chip="{ props, item }">
          <v-chip v-bind="props" :color="getColor(item.raw)">
            <v-icon :icon="getIcon(item.raw)" />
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
                class="dropdownArrow"
                :icon="mdiChevronUp"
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
                  :key="(docType as string)"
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
                      'documentSelection.documentFilterSettings.hiddenDocumentsLabel'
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
                      'documentSelection.documentFilterSettings.downloadableDocumentsLabel'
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
                      'documentSelection.documentFilterSettings.ratingExcellentLabel'
                    )
                  "
                  @click.stop
                />
              </v-chip-group>
            </div>
          </v-expansion-panel-title>
          <v-expansion-panel-text v-if="selectedDocTypes.length > 0">
            <FilterMetadata
              :document-types="selectedDocTypes"
              :filters="selectedMetadataFilter"
              @update="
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
import {
  mdiAccount,
  mdiChevronUp,
  mdiDownload,
  mdiEyeOff,
  mdiFileDocument,
  mdiSeal,
} from "@mdi/js";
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
  getTagsFromData,
} from "~/services/tagService";
import {
  DocumentTypeToIcon,
  DocumentTypeToLocalizationId,
} from "~/utils/DocumentType";
import FilterMetadata, {
  MetadataFilterOperation,
  type DocumentMetadataFilterOperation,
} from "../metadataFilter/FilterMetadata.vue";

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
    }
    lectures {
      id
      displayName
      aliases
    }
  }
`);
const emitFilterValues = () => {
  const result: DocumentFilter[] = [];
  const lectureIds = [
    ...new Set(
      selectedTags.value
        .filter((x) => x.type === SearchOptionType.Lecture)
        .map((x) => x.id)
    ),
  ];
  if (lectureIds.length !== 0) {
    result.push({ lectureIds: lectureIds });
  }
  const examinerIds = [
    ...new Set(
      selectedTags.value
        .filter((x) => x.type === SearchOptionType.Examiner)
        .map((x) => x.id)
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
      selectedMetadataFilter.value
    );
    if (metadataFilter.length > 0) {
      result.push(...metadataFilter);
    }
  }
  emit("filterOptions", result);
};

const { result, loading } = useQuery(TagQuery);
const tags = computed(() =>
  result.value ? getTagsFromData(result.value) : []
);
const selectedDocTypes: Ref<DocumentType[]> = ref([]);
const selectedTags: Ref<TagSearchOption[]> = ref([]);

const selectedOtherFilters: Ref<OtherFilters[]> = ref([]);

const selectedMetadataFilter = ref<DocumentMetadataFilterOperation | undefined>(
  undefined
);

const getIcon = (tag: TagSearchOption) => {
  const iconFromTag: { [tagType in SearchOptionType]: string } = {
    [SearchOptionType.Lecture]: mdiFileDocument,
    [SearchOptionType.Examiner]: mdiAccount,
  };
  return iconFromTag[tag.type];
};

const getColor = (tag: TagSearchOption) => {
  const colorFromTag: { [tagType in SearchOptionType]: string } = {
    [SearchOptionType.Lecture]: "primary",
    [SearchOptionType.Examiner]: "secondary",
  };
  return colorFromTag[tag.type];
};

function isValidMetadataFilterOperation(
  op: MetadataFilterOperation
): op is Required<MetadataFilterOperation> {
  return !!op.metadata;
}
const metadataFilterToDocumentFilter: (
  filters: MetadataFilterOperation[]
) => DocumentFilter[] = (filters) => {
  return filters
    .filter(isValidMetadataFilterOperation)
    .map(({ operation, metadata }) => operation.toDocumentFilter(metadata))
    .filter((result) => result.state === "Success")
    .map((result) => result.result as DocumentFilter);
};

const metadataToDocumentFilter: (
  metadata: DocumentMetadataFilterOperation
) => DocumentFilter[] = (metadata) => {
  let commonFilters = metadataFilterToDocumentFilter(metadata.common);
  let filters = Object.entries(metadata.documents).flatMap(
    ([document, value]) => {
      let filters = metadataFilterToDocumentFilter(value);
      return filters;
    }
  );
  filters.push(...commonFilters);
  return filters;
};
</script>

<script lang="ts">
export type DocumentFilterByType = {
  type: DocumentType;
  filters: DocumentFilter[];
};
</script>
