<template>
  <v-card
    v-for="documentType in Object.values(DocumentType).filter(
      (type) => metadata[type],
    )"
    :key="documentType"
    elevation="0"
    class="mt-4"
  >
    <v-card-title class="py-0 text-wrap font-weight-bold">
      {{ $t(DocumentTypeToLocalizationIdPlural[documentType]) }}
    </v-card-title>
    <v-card-item class="py-0">
      <ExplicitMetadataFilter
        v-model:filters="filters[documentType]"
        :metadata="metadata[documentType]!!"
        :data="examFilters[documentType]"
        :document-type="documentType"
      />
      <ShowMore :title="$t('metadataFilter.advanced.title')">
        <AdvancedFilterMetadata
          v-model:filters="filters[documentType]"
          :metadata="metadata[documentType]!!"
          :document-type="documentType"
        />
      </ShowMore>
    </v-card-item>
  </v-card>
</template>

<script setup lang="ts">
import { DocumentType } from "@/model/generated/graphql";
import {
  useMetadataFilter,
  type DocumentMetadataFilter,
} from "@/stores/metadataFilter";
import type { FilterValue, Metadata } from "@/utils/MetadataOperation";

import AdvancedFilterMetadata from "./AdvancedFilterMetadata.vue";
import ExplicitMetadataFilter from "./ExplicitMetadataFilter.vue";
import {
  defaultPerDocument,
  DocumentTypeToLocalizationIdPlural,
  type PerDocument,
} from "@/utils/DocumentType";
import { examFilters } from "@/utils/MetadataExplicit";
import { ref, watch, type Ref } from "vue";
import ShowMore from "../core/ShowMore.vue";

const props = defineProps<{
  metadata: { [key in DocumentType]?: Ref<Metadata[]> };
}>();

const emit = defineEmits<{
  (e: "update:metadata", filter: DocumentMetadataFilter): void;
}>();

const $metadataFilter = useMetadataFilter();
$metadataFilter.$subscribe((_, { filters }) => {
  emit("update:metadata", filters);
});

const filters = ref<
  PerDocument<{ [key: string]: FilterValue<Metadata, true> }>
>(defaultPerDocument({}));
</script>

<script lang="ts">
export type DocumentMetadataFilterOperation = {
  common: FilterValue<Metadata>[];
  documents: {
    [key in DocumentType]: FilterValue<Metadata>[];
  };
};
export type DocumentTypeMetadata = {
  [key in DocumentType]?: {
    documentType: DocumentType;
    metadata: { loading: Ref<boolean>; metadata: Ref<Metadata[]> };
  };
};
</script>
