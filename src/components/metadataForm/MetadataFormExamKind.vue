<template>
  <GenericMetadataForm
    :metadata="metadata"
    :sizes="sizes"
    :filtering="filtering"
  >
    <template #default="{ update }">
      <MetadataStringVue
        v-model="metadata"
        :items="items"
        :label="metadata.key"
        :tooltip="tooltip"
        :rules="rules"
        :validate-on="validateOn"
        @update:metadata="
          update();
          emit('update:input', metadataToInput(metadata));
        "
      >
        <template #title="_props">
          <slot name="title" v-bind="_props" />
        </template>
      </MetadataStringVue>
    </template>
  </GenericMetadataForm>
</template>

<script lang="ts" setup>
import { $t } from "@/i18n";
import { DocumentType, type MetadataInput } from "@/model/generated/graphql";
import type { MetadataFilter } from "@/utils/MetadataFilter";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import {
  metadataToInput,
  type FilterOperation,
  type MetadataInfo,
  type MetadataString,
  type WithValue,
} from "@/utils/MetadataOperation";
import MetadataStringVue from "../metadata/MetadataString.vue";
import GenericMetadataForm from "@/composable/GenericMetadataForm.vue";
import { ref } from "vue";

const props = defineProps<
  {
    metadata?: WithValue<MetadataString> & MetadataInfo;
    value?: string;
    filtering?: {
      filter: MetadataFilter;
      operation: FilterOperation;
      type: DocumentType;
    };
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items">
>();
const emit = defineEmits<{
  (e: "update:input", v: MetadataInput): void;
}>();

const metadata = ref<WithValue<MetadataString> & MetadataInfo>(
  props.metadata ?? {
    type: "String",
    key: "exam_kind",
    value: props.value ?? "",
    supportsComparison: true,
    optional: false,
  },
);
const items = ["bachelor", "master", "state"].map((k) =>
  $t(`metadata.${metadata.value.key}.values.${k}`),
);
</script>
