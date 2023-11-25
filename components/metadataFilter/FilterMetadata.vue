<template>
  <v-card 
    v-for="documentType in Object.values(DocumentType).filter((type) => metadata[type])" 
    :key="documentType"
    elevation="0" 
    class="mt-4"
  >
    <v-card-title class="py-0 text-wrap font-weight-bold">
      {{ $t(DocumentTypeToLocalizationIdPlural[documentType]) }}
    </v-card-title>
    <v-card-item class="py-0">
      <ExplicitMetadataFilter
        :metadata="metadata[documentType]!!"
        :filter="metadataFilters"
        :data="examFilters[documentType]"
      />
    </v-card-item>
  </v-card>

  <AdvancedFilterMetadata
    :metadata="metadata"
    :filters="metadataFilters"
  />
</template>

<script setup lang="ts">
import { DocumentType } from "~/model/generated/graphql";
import {
  MetadataFilter,
  type DocumentMetadataFilter,
} from "~/utils/MetadataFilter";
import { FilterValue, Metadata } from "~/utils/MetadataOperation";

import AdvancedFilterMetadata from "./AdvancedFilterMetadata.vue";
import ExplicitMetadataFilter from "./ExplicitMetadataFilter.vue";

const props = defineProps<{
  metadata: {[key in DocumentType]?: Metadata<true>[]},
  filters?: DocumentMetadataFilter
}>()

const emit = defineEmits<{
  (e: "update:metadata", filter: DocumentMetadataFilter): void;
}>();


const metadataFilters = new MetadataFilter();
metadataFilters.attach((filters) => emit("update:metadata", filters));

if (props.filters) {
  for (let [type, filter] of Object.entries(props.filters)) {
    metadataFilters.addFilter(type as DocumentType, filter);
  }
}

const examFilters = {
  [DocumentType.OralExam]: [
    { key: 'exam_kind', operation: EqualFilterOperation, items: ['Bachelorprüfung', 'Masterprüfung'] },
    { key: 'grade', operation: EqualFilterOperation, items: grades },
    { key: 'participation', operation: EqualFilterOperation },
    { key: 'degree', operation: EqualFilterOperation },
    { key: 'course_list', operation: EqualFilterOperation }
  ],
  [DocumentType.OralReexam]: [
    { key: 'exam_kind', operation: EqualFilterOperation, items: ['Bachelorprüfung', 'Masterprüfung'] },
    { key: 'passed', operation: EqualFilterOperation },
    { key: 'preparation', operation: EqualFilterOperation },
    { key: 'degree', operation: EqualFilterOperation },
    { key: 'course_list', operation: EqualFilterOperation }
  ],
  [DocumentType.WrittenExam]: [],
  [DocumentType.WrittenMock]: []
}
</script>

<script lang="ts">
export type DocumentMetadataFilterOperation = {
  common: FilterValue<Metadata<true>, true>[];
  documents: {
    [key in DocumentType]: FilterValue<Metadata<true>, true>[];
  };
};
export type DocumentTypeMetadata = {
  [key in DocumentType]?: {
    documentType: DocumentType;
    metadata: { loading: Ref<boolean>; metadata: Ref<Metadata[]> };
  };
};
</script>
