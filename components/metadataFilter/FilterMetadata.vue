<template>
  <v-card>
    <v-card-title>
      COMMON
      <v-btn
        :icon="mdiPlus"
        variant="text"
        style="float: right"
        @click="
          () => filters.common.push({ operation: ValidFilterOperation.NONE })
        "
      />
    </v-card-title>
    <v-expansion-panels
      v-if="metadatas.common.value.length > 0"
      class="text-left"
      variant="accordion"
    >
      <v-expansion-panel v-for="(filter, index) in filters.common" :key="index">
        <v-expansion-panel-title>
          <template v-slot:actions="{ expanded }">
            <v-btn
              :icon="mdiDelete"
              variant="text"
              @click.capture="
                () =>
                  (filters.common = filters.common.filter(
                    (_, i) => i !== index
                  ))
              "
            />
            <v-btn
              class="dropdownArrow"
              :icon="mdiChevronUp"
              :class="expanded ? 'rotate' : ''"
              variant="text"
            />
          </template>
          {{ `${filter.operation} ${filter.metadata?.key}` }}
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <FilterMetadataEntry
            :metadatas="metadatas.common.value"
            :model="filter"
          />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-card>
  <v-card
    v-for="([documentType, documentFilters], index) in Object.entries(
      filters.documents
    )"
    :key="index"
    class="mt-4"
  >
    <v-card-title>
      {{ $t(DocumentTypeToLocalizationId[documentType as DocumentType]) }}
      <v-btn
        :icon="mdiPlus"
        variant="text"
        style="float: right"
        @click="
          () => documentFilters.push({ operation: ValidFilterOperation.NONE })
        "
      />
    </v-card-title>
    <v-expansion-panels
      v-if="(metadatas.documents[documentType as DocumentType]?.metadata.metadata.value ?? []).length > 0"
      variant="accordion"
    >
      <v-expansion-panel
        v-for="(filter, index) in documentFilters"
        :key="index"
      >
        <v-expansion-panel-title>
          <template v-slot:actions="{ expanded }">
            <v-btn
              :icon="mdiDelete"
              variant="text"
              @click.capture="
                () =>
                  (filters.common = filters.common.filter(
                    (_, i) => i !== index
                  ))
              "
            />
            <v-btn
              class="dropdownArrow"
              :icon="mdiChevronUp"
              :class="expanded ? 'rotate' : ''"
              variant="text"
            />
          </template>
          {{ `${filter.operation} ${filter.metadata?.key}` }}
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <FilterMetadataEntry
            :metadatas="metadatas.documents[documentType as DocumentType]?.metadata.metadata.value ?? []"
            :model="filter"
          />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </v-card>
</template>

<script setup lang="ts">
import { mdiChevronUp, mdiDelete, mdiPlus } from "@mdi/js";
import { DocumentType } from "~/model/generated/graphql";
import { Metadata } from "~/plugins/metadata";
import FilterMetadataEntry from "./FilterMetadataEntry.vue";

const { $useMetadata } = useNuxtApp();

const props = defineProps({
  documentType: {
    type: Object as () => DocumentType[],
    required: true,
  },
  model: {
    type: Object as () => DocumentMetadataFilterOperation,
    required: true,
  },
});

const filters: DocumentMetadataFilterOperation = props.model;

type DocumentTypeMetadata = {
  [key in DocumentType]?: {
    documentType: DocumentType;
    metadata: { loading: Ref<boolean>; metadata: Ref<Metadata[]> };
  };
};
const metadataStates = props.documentType
  .map((documentType) => {
    return {
      documentType,
      ...$useMetadata.get(documentType),
    };
  })
  .reduce<DocumentTypeMetadata>((acc, { documentType, loading, metadata }) => {
    acc[documentType] = {
      documentType,
      metadata: {
        loading,
        metadata,
      },
    };
    return acc;
  }, {});

const metadatas = computed(() => {
  const commonMetadata = [];
  let finalMetadata: DocumentTypeMetadata = {};
  if (Object.entries(metadataStates).length > 1) {
    for (let [
      _,
      {
        documentType,
        metadata: { loading, metadata },
      },
    ] of Object.entries(metadataStates)) {
      finalMetadata[documentType] = {
        documentType,
        metadata: {
          loading,
          metadata: ref([]),
        },
      };
      for (let data of metadata.value) {
        const isCommon = Object.values(metadataStates).reduce<boolean>(
          (acc, { metadata: { metadata: m } }) =>
            acc && !!m.value.find((d) => d.key == data.key),
          true
        );
        if (
          isCommon &&
          commonMetadata.find((d) => d.key === data.key) == undefined
        ) {
          commonMetadata.push(data);
        } else if (!isCommon) {
          finalMetadata[documentType]?.metadata.metadata.value.push(data);
        }
      }
    }
  } else {
    finalMetadata = metadataStates;
  }
  return {
    common: ref(commonMetadata),
    documents: {
      ...finalMetadata,
    },
  };
});
</script>

<script lang="ts">
export enum ValidFilterOperation {
  NONE = "-",
  EQUAL = "=",
  GREATER_EQUAL = ">=",
  LESS_EQUAL = "<=",
  HAS = "has",
  MISSES = "misses",
}
export type MetadataFilterOperation = {
  operation: ValidFilterOperation;
  metadata?: Metadata;
};

export type DocumentMetadataFilterOperation = {
  common: MetadataFilterOperation[];
  documents: {
    [key in DocumentType]?: MetadataFilterOperation[];
  };
};
</script>
