<template>
  <GenericMetadataForm
    :metadata="metadata"
    :sizes="sizes"
    :filtering="filtering"
  >
    <template #default="{ update }">
      <MetadataBooleanVue
        v-model="metadata"
        :label="metadata.key"
        :tooltip="tooltip"
        :rules="rules"
        :validate-on="validateOn"
        :checkbox="checkbox"
        :density="density"
        :disabled="displayOnly"
        :readonly="readonly"
        :hide-details="hideDetails"
        :clearable="clearable"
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
      </MetadataBooleanVue>
    </template>
  </GenericMetadataForm>
</template>

<script lang="ts" setup>
import {
  metadataToInput,
  type FilterOperation,
  type MetadataBool,
  type MetadataInfo,
  type WithValue,
} from "@/utils/MetadataOperation";
import { DocumentType, type MetadataInput } from "@/model/generated/graphql";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import MetadataBooleanVue from "../metadata/MetadataBoolean.vue";
import GenericMetadataForm from "@/composable/GenericMetadataForm.vue";
import { ref } from "vue";
import { watch } from "vue";

const props = withDefaults(
  defineProps<
    {
      metadata?: WithValue<MetadataBool> & MetadataInfo;
      value?: boolean;
      checkbox?: boolean;
      filtering?: {
        operation: FilterOperation;
        type: DocumentType;
      };
      rules: ((data: boolean) => boolean)[];
    } & Omit<
      CommonMetadataDiplay<string>,
      "labels" | "label" | "items" | "rules"
    >
  >(),
  {
    checkbox: true,
    filtering: undefined,
    metadata: undefined,
  },
);
const emit = defineEmits<{
  (e: "update:input", v: MetadataInput): void;
  (e: "update:metadata", v: WithValue<MetadataBool & MetadataInfo>): void;
  (e: "update:clear"): void;
}>();

const metadata = ref<WithValue<MetadataBool> & MetadataInfo>(
  props.metadata ?? {
    type: "Boolean",
    key: "passed",
    value: props.value ?? false,
    supportsComparison: false,
    optional: false,
  },
);
watch(props, () => {
  if (props.metadata) {
    metadata.value = props.metadata;
  } else {
    metadata.value.value = props.value as typeof metadata.value.value;
  }
});
</script>
