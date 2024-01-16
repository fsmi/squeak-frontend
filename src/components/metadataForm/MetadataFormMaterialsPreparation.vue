<template>
  <GenericMetadataForm :metadata="metadata" :filtering="filtering">
    <template #="{ update }">
      <MetadataStringVue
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
  MetadataInfo,
  MetadataString,
  WithValue,
} from "@/utils/MetadataOperation";
import MetadataStringVue from "../metadata/MetadataString.vue";
import { useMetadata } from "@/stores/metadata";
import GenericMetadataForm from "@/composable/GenericMetadataForm.vue";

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
  key: "materials_preparation",
  value: props.value ?? "",
  supportsComparison: false,
};
</script>
