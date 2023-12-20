<template>
  <MetadataBooleanVue
    :metadata="metadata"
    :label="metadata.key"
    :tooltip="tooltip"
    :title="title"
    :desc="desc"
    :validate-on="validateOn"
    :checkbox="checkbox"
    @update:metadata="
      () => {
        if (!!filtering) {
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
import { DocumentType } from "@/model/generated/graphql";
import type { MetadataFilter } from "@/utils/MetadataFilter";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import type {
  FilterOperation,
  MetadataBool,
  MetadataInfo,
  WithValue,
} from "@/utils/MetadataOperation";
import MetadataBooleanVue from "../metadata/MetadataBoolean.vue";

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
  key: "recommendation",
  value: props.value ?? false,
  supportsComparison: false,
};
</script>
