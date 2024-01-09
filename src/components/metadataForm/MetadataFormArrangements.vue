<template>
  <MetadataStringVue
    :metadata="metadata"
    :label="metadata.key"
    :tooltip="tooltip"
    :rules="rules"
    :validate-on="validateOn"
    @update:metadata="
      () => {
        if (
          !!filtering &&
          useMetadata().metadatas[filtering.type]?.find(
            (m) => m.key === metadata.key,
          ) !== undefined
        ) {
          filtering.filter.setFilter(filtering.type, metadata.key, {
            operation: filtering.operation,
            metadata: metadata,
          });
        }
      }
    "
  />
</template>

<script lang="ts" setup>
import type { MetadataFilter } from "@/utils/MetadataFilter";
import type {
  FilterOperation,
  MetadataInfo,
  MetadataString,
  WithValue,
} from "@/utils/MetadataOperation";
import { DocumentType } from "@/model/generated/graphql";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import MetadataStringVue from "@/components/metadata/MetadataString.vue";
import { useMetadata } from "@/stores/metadata";

const props = defineProps<
  {
    value?: string;
    filtering?: {
      filter: MetadataFilter;
      operation: FilterOperation;
      type: DocumentType;
    };
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items">
>();

const metadata: WithValue<MetadataString> & MetadataInfo = {
  type: "String",
  key: "arrangements",
  value: props.value ?? "",
  supportsComparison: false,
};
</script>
