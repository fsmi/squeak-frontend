<template>
  <GenericMetadataForm :metadata="metadata" :filtering="filtering">
    <template #default="{ update }">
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
  key: "arrangements",
  value: props.value ?? "",
  supportsComparison: false,
};
</script>
