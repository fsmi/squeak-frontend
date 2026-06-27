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
        :density="density"
        :disabled="displayOnly"
        :readonly="readonly"
        :hide-details="hideDetails"
        :clearable="clearable"
        v-bind="$attrs"
        custom
        @update:clear="emit('update:clear')"
        @update:metadata="
          update();
          emit('update:metadata', metadata);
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
import { ref, watch } from "vue";

const props = defineProps<
  {
    metadata?: WithValue<MetadataString> & MetadataInfo;
    value?: string;
    filtering?: {
      operation: FilterOperation;
      type: DocumentType;
    };
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items">
>();
const emit = defineEmits<{
  (e: "update:input", v: MetadataInput): void;
  (e: "update:metadata", v: WithValue<MetadataString & MetadataInfo>): void;
  (e: "update:clear"): void;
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
watch(props, () => {
  if (props.metadata) {
    metadata.value = props.metadata;
  } else {
    metadata.value.value = props.value as typeof metadata.value.value;
  }
});
</script>
