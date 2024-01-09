<template>
  <MetadataBooleanVue
    :metadata="metadata"
    :label="metadata.key"
    :tooltip="tooltip"
    :validate-on="validateOn"
    :checkbox="checkbox"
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
  MetadataBool,
  MetadataInfo,
  WithValue,
} from "@/utils/MetadataOperation";
import { DocumentType } from "@/model/generated/graphql";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import MetadataBooleanVue from "../metadata/MetadataBoolean.vue";
import { useMetadata } from "@/stores/metadata";

const props = defineProps<
  {
    value?: boolean;
    checkbox?: boolean;
    filtering?: {
      filter: MetadataFilter;
      operation: FilterOperation;
      type: DocumentType;
    };
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items">
>();

const metadata: WithValue<MetadataBool> & MetadataInfo = {
  type: "Boolean",
  key: "passed",
  value: props.value ?? false,
  supportsComparison: false,
};
</script>
