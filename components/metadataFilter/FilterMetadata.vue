<template>
  <div
    v-for="(
      type, index
    ) in props.documentTypes"
    :key="index"
  >
    <v-card  class="mt-4">
      <v-card-title>
        {{
          $t(DocumentTypeToLocalizationId[type])
        }}
        <v-btn
          :icon="mdiPlus"
          variant="text"
          style="float: right"
          @click="filters.addFilter(type,{ operation: NoFilterOperation })"
        />
      </v-card-title>
      <v-expansion-panels variant="accordion">
        <v-expansion-panel
          v-for="(filter, filterIndex) in filters!!.getDocument(type)"
          :key="filterIndex"
        >
          <v-expansion-panel-title>
            <template #actions="{ expanded }">
              <v-btn
                :icon="mdiDelete"
                variant="text"
                @click.capture="() => {
                  filters.removeFilter(type, filterIndex)
                }
                "
              />
              <v-btn
                class="animate"
                :icon="mdiChevronDown"
                :class="expanded ? 'rotate' : ''"
                variant="text"
              />
            </template>
            {{
              $t(
                `metadataFilter.operator.${filters.getDocument(type)[filterIndex].operation.display}`,
              ) +
              " " +
              `${filters.getDocument(type)[filterIndex].metadata?.key}`
            }}
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <FilterMetadataEntry
              :metadatas="metadataStates[type]!!.metadata.metadata.value"
              :value="filter"
              @update="
                filters.setFilter(type, filterIndex, $event)
                emit('update', filters.getAllDocuments());
              "
            />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronDown, mdiDelete, mdiPlus } from "@mdi/js";
import { DocumentType } from "~/model/generated/graphql";
import {
  FilterValue,
  Metadata,
  NoFilterOperation,
} from "~/utils/MetadataOperation";
import { MetadataFilter, type DocumentMetadataFilter } from "~/utils/MetadataFilter";

import FilterMetadataEntry from "./FilterMetadataEntry.vue";

const { $useMetadata } = useNuxtApp();

const props = defineProps({
  documentTypes: {
    type: Object as () => DocumentType[],
    required: true,
  },
  filters: {
    type: Object as () => DocumentMetadataFilter,
    default: undefined,
    required: false,
  },
});

const emit = defineEmits<{
  (e: "update", filter: DocumentMetadataFilter): void;
}>();

type DocumentTypeMetadata = {
  [key in DocumentType]?: {
    documentType: DocumentType;
    metadata: { loading: Ref<boolean>; metadata: Ref<Metadata[]> };
  };
};
const metadataStates = computed(() =>
  props.documentTypes
    .map((documentType) => {
      return {
        documentType,
        ...$useMetadata.get(documentType),
      };
    })
    .reduce<DocumentTypeMetadata>(
      (acc, { documentType, loading, metadata }) => {
        acc[documentType] = {
          documentType,
          metadata: {
            loading,
            metadata,
          },
        };
        return acc;
      },
      {},
    ),
);

  const filters = ref(new MetadataFilter())!!
  if (props.filters) {
    for (let [type, filter] of Object.entries(props.filters)) {
      filters.value.addFilter(type as DocumentType, ...filter)
    }
  }
</script>

<script lang="ts">
export type DocumentMetadataFilterOperation = {
  common: FilterValue<Metadata<true>, true>[];
  documents: {
    [key in DocumentType]: FilterValue<Metadata<true>, true>[];
  };
};
</script>
