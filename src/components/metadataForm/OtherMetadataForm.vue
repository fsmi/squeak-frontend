<template>
  <GenericMetadataForm :metadata="model" :sizes="sizes" :filtering="filtering">
    <template #default="{ update }">
      <MetadataAny
        v-model="model"
        :label="model.key"
        :tooltip="tooltip"
        :rules="rules"
        :validate-on="validateOn"
        :density="density"
        :disabled="displayOnly"
        :readonly="readonly"
        :hide-details="hideDetails"
        :clearable="clearable"
        @update:clear="emit('update:clear')"
        @update:metadata="
          update();
          emit('update:metadata', model);
          emit('update:input', metadataToInput(model));
        "
      >
        <template #title="_props">
          <slot name="title" v-bind="_props" />
        </template>
      </MetadataAny>
    </template>
  </GenericMetadataForm>
</template>

<script lang="ts" setup>
import { DocumentType, type MetadataInput } from "@/model/generated/graphql";

import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import {
  withDefaultValue,
  type FilterOperation,
  type Metadata,
  metadataToInput,
  type WithValue,
} from "@/utils/MetadataOperation";
import GenericMetadataForm from "@/composable/GenericMetadataForm.vue";
import MetadataAny from "../metadata/MetadataAny.vue";
import { ref } from "vue";
import { watch } from "vue";

const props = defineProps<
  {
    metadata: Metadata;
    value?: string;
    filtering?: {
      operation: FilterOperation;
      type: DocumentType;
    };
  } & Omit<CommonMetadataDiplay<string>, "labels" | "label" | "items">
>();
const emit = defineEmits<{
  (e: "update:input", v: MetadataInput): void;
  (e: "update:metadata", v: WithValue<Metadata>): void;
  (e: "update:clear"): void;
}>();

const model = ref(withDefaultValue(props.metadata) as WithValue<Metadata>);
watch(props, () => {
  if (props.metadata) {
    model.value = props.metadata as WithValue<Metadata>;
  } else {
    model.value.value = props.value as typeof model.value.value;
  }
});
</script>
