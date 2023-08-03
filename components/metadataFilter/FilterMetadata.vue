<template>
  <div
    v-for="(
      [documentType, metadata, documentFilter], index
    ) in filterCategories"
    :key="index"
  >
    <v-card v-if="metadata.length > 0" class="mt-4">
      <v-card-title>
        {{
          $t(
            !!documentType
              ? DocumentTypeToLocalizationId[documentType]
              : "metadataFilter.common"
          )
        }}
        <v-btn
          :icon="mdiPlus"
          variant="text"
          style="float: right"
          @click="documentFilter.push({ operation: NoFilterOperation })"
        />
      </v-card-title>
      <v-expansion-panels variant="accordion">
        <v-expansion-panel
          v-for="(filter, filterIndex) in documentFilter"
          :key="filterIndex"
        >
          <v-expansion-panel-title>
            <template #actions="{ expanded }">
              <v-btn
                :icon="mdiDelete"
                variant="text"
                @click.capture="
                  () =>
                    (filters.common = filters.common.filter(
                      (_, i) => i !== filterIndex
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
            {{
              $t(
                `metadataFilter.operator.${documentFilter[filterIndex].operation.display}`
              ) +
              " " +
              `${documentFilter[filterIndex].metadata?.key}`
            }}
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <FilterMetadataEntry
              :metadatas="metadata"
              :value="filter"
              @update="
                documentFilter[filterIndex] = $event;
                emit('update', filters);
              "
            />
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { mdiChevronUp, mdiDelete, mdiPlus } from "@mdi/js";
import { DocumentType } from "~/model/generated/graphql";
import {
  EqualFilterOperation,
  FilterOperation,
  GreaterEqualFilterOperation,
  HasFilterOperation,
  LessEqualFilterOperation,
  Metadata,
  MissesFilterOperation,
  NoFilterOperation,
} from "~/plugins/metadata";
import FilterMetadataEntry from "./FilterMetadataEntry.vue";

const { $useMetadata } = useNuxtApp();

const props = defineProps({
  documentTypes: {
    type: Object as () => DocumentType[],
    required: true,
  },
  filters: {
    type: Object as () => DocumentMetadataFilterOperation,
    default: undefined,
    required: false,
  },
});

const emit = defineEmits<{
  (e: "update", filter: DocumentMetadataFilterOperation): void;
}>();

let filters: Ref<DocumentMetadataFilterOperation> = ref(
  props.filters ?? {
    common: [],
    documents: Object.values(DocumentType).reduce((acc, k) => {
      return { [k]: [], ...acc };
    }, {}) as DocumentMetadataFilterOperation["documents"],
  }
);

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
      {}
    )
);

const metadatas = computed(() => {
  const commonMetadata = [];
  let finalMetadata: DocumentTypeMetadata = {};
  if (Object.entries(metadataStates.value).length > 1) {
    for (let [
      _,
      {
        documentType,
        metadata: { loading, metadata },
      },
    ] of Object.entries(metadataStates.value)) {
      finalMetadata[documentType] = {
        documentType,
        metadata: {
          loading,
          metadata: ref([]),
        },
      };
      for (let data of metadata.value) {
        const isCommon = Object.values(metadataStates.value).reduce<boolean>(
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
    finalMetadata = metadataStates.value;
  }
  return {
    common: ref(commonMetadata),
    documents: {
      ...finalMetadata,
    },
  };
});

const splitMetadataAndFilters: (
  metadata: (typeof metadatas)["value"],
  filters: DocumentMetadataFilterOperation
) => [DocumentType | undefined, Metadata[], MetadataFilterOperation[]][] = (
  metadata,
  filters
) => {
  let common: [
    DocumentType | undefined,
    Metadata[],
    MetadataFilterOperation[]
  ] = [undefined, metadata.common.value, filters.common];
  let documents: [
    DocumentType | undefined,
    Metadata[],
    MetadataFilterOperation[]
  ][] = Object.values(DocumentType).map((type) => [
    type,
    metadata.documents[type]?.metadata.metadata.value ?? [],
    filters.documents[type],
  ]);
  return [common, ...documents];
};

const filterCategories = computed(() =>
  splitMetadataAndFilters(metadatas.value, filters.value)
);
</script>

<script lang="ts">
export const NormalFilterOperation = [
  EqualFilterOperation,
  HasFilterOperation,
  MissesFilterOperation,
];
export const ExtendedFilterOperation = [
  GreaterEqualFilterOperation,
  LessEqualFilterOperation,
  ...NormalFilterOperation,
];

export type MetadataFilterOperation = {
  operation: FilterOperation;
  metadata?: Metadata;
};

export type DocumentMetadataFilterOperation = {
  common: MetadataFilterOperation[];
  documents: {
    [key in DocumentType]: MetadataFilterOperation[];
  };
};
</script>
