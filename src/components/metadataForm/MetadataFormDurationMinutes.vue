<template>
  <MetadataNumberVue
    :metadata="metadata"
    :label="metadata.key"
    :tooltip="tooltip"
    :title="title"
    :desc="desc"
    :rules="rules"
    :validate-on="validateOn"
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
  MetadataInfo,
  MetadataNumber,
  WithValue,
} from "@/utils/MetadataOperation";
import MetadataNumberVue from "../metadata/MetadataNumber.vue";

const props = defineProps<
  {
    value?: number;
    filtering?: {
      filter: MetadataFilter;
      operation: FilterOperation;
      type: DocumentType;
    };
    rules: ((value: number) => boolean)[];
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items" | "rules">
>();

const metadata: WithValue<MetadataNumber> & MetadataInfo = {
  type: "Int",
  key: "duration_minutes",
  value: props.value ?? 0,
  supportsComparison: false,
};
</script>
