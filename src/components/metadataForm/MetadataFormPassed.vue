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
  key: "passed",
  value: props.value ?? false,
  supportsComparison: false,
};
</script>
