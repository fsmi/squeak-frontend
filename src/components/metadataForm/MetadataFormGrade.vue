<template>
  <GenericMetadataForm
    :metadata="metadata"
    :sizes="sizes"
    :filtering="filtering"
  >
    <template #default="{ update }">
      <MetadataNumberVue
        v-model="metadata"
        :items="grades"
        :label="metadata.key"
        :tooltip="tooltip"
        :rules="rules"
        :validate-on="validateOn"
        :density="density"
        :disabled="displayOnly"
        :readonly="readonly"
        :hide-details="hideDetails"
        :clearable="clearable"
        @update:metadata="
          update();
          emit('update:metadata', metadata);
          emit('update:input', metadataToInput(metadata));
        "
      >
        <template #title="_props">
          <slot name="title" v-bind="_props" />
        </template>
      </MetadataNumberVue>
    </template>
  </GenericMetadataForm>
</template>

<script lang="ts" setup>
import { DocumentType, type MetadataInput } from "@/model/generated/graphql";
import { grades } from "@/utils/Grades";

import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import {
  metadataToInput,
  type FilterOperation,
  type MetadataInfo,
  type MetadataNumber,
  type WithValue,
} from "@/utils/MetadataOperation";
import MetadataNumberVue from "../metadata/MetadataNumber.vue";
import GenericMetadataForm from "@/composable/GenericMetadataForm.vue";
import { ref, watch } from "vue";

const props = defineProps<
  {
    metadata?: WithValue<MetadataNumber> & MetadataInfo;
    value?: number;
    filtering?: {
      operation: FilterOperation;
      type: DocumentType;
    };
    rules?: ((value: number) => boolean)[];
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items" | "rules">
>();
const emit = defineEmits<{
  (e: "update:input", v: MetadataInput): void;
  (e: "update:metadata", v: WithValue<MetadataNumber & MetadataInfo>): void;
}>();

const metadata = ref<WithValue<MetadataNumber> & MetadataInfo>(
  props.metadata ?? {
    type: "Float",
    key: "grade",
    value: props.value ?? 0,
    supportsComparison: true,
    optional: false,
  },
);
watch(props, () => {
  if (props.metadata) {
    metadata.value = props.metadata;
  } else {
    metadata.value.value = props.value ?? metadata.value.value;
  }
});
</script>
