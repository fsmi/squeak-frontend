<template>
  <MetadataNumber
    :metadata="metadata"
    :items="grades"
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
import { MetadataFilter, type MetadataNumber } from "#imports";
import { DocumentType } from "~/model/generated/graphql";
import type { CommonMetadataDiplay } from "~/utils/MetadataForm";

const props = defineProps<
  {
    value?: number;
    filtering?: {
      filter: MetadataFilter;
      operation: FilterOperation;
      type: DocumentType;
    };
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items">
>();

const metadata: WithValue<MetadataNumber> & MetadataInfo = {
  type: "Float",
  key: "grade",
  value: props.value ?? 0,
  supportsComparison: false,
};
</script>
