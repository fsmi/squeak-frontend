<template>
  <GenericMetadataForm :metadata="metadata" :filtering="filtering">
    <template #default="{ update }">
      <MetadataBooleanVue
        :metadata="metadata"
        :label="metadata.key"
        $attrs
        @update:metadata="update"
      />
    </template>
  </GenericMetadataForm>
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
import GenericMetadataForm from "@/composable/GenericMetadataForm.vue";

const props = withDefaults(
  defineProps<
    {
      value?: boolean;
      checkbox?: boolean;
      filtering?: {
        filter: MetadataFilter;
        operation: FilterOperation;
        type: DocumentType;
      };
    } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items">
  >(),
  {
    checkbox: true,
    filtering: undefined,
  },
);

const metadata: WithValue<MetadataBool> & MetadataInfo = {
  type: "Boolean",
  key: "recommendation",
  value: props.value ?? false,
  supportsComparison: true,
};
</script>
