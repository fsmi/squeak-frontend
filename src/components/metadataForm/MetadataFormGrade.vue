<template>
  <GenericMetadataForm :metadata="metadata" :filtering="filtering">
    <template #default="{ update }">
      <MetadataNumberVue
        :metadata="metadata"
        :items="grades"
        :label="metadata.key"
        $attrs
        @update:metadata="update"
      /> </template
  ></GenericMetadataForm>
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
import GenericMetadataForm from "@/composable/GenericMetadataForm.vue";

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
