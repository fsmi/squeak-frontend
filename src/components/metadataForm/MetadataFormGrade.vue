<template>
  <MetadataNumberVue
    :metadata="metadata"
    :items="grades"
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
import { DocumentType } from "@/model/generated/graphql";
import { grades } from "@/utils/Grades";
import type { MetadataFilter } from "@/utils/MetadataFilter";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import type {
  FilterOperation,
  MetadataInfo,
  MetadataNumber,
  WithValue,
} from "@/utils/MetadataOperation";
import MetadataNumberVue from "../metadata/MetadataNumber.vue";
import { useMetadata } from "@/stores/metadata";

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
  type: "Float",
  key: "grade",
  value: props.value ?? 0,
  supportsComparison: true,
};
</script>
