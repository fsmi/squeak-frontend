<template>
  <GenericMetadataForm
    :metadata="metadata"
    :sizes="sizes"
    :filtering="filtering"
  >
    <template #default="{ update }">
      <MetadataStringYesNoComment
        v-if="!simple"
        v-model="metadata"
        v-model:selection="selection"
        :label="metadata.key"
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
          emit('update:metadata', metadata);
          emit('update:input', metadataToInput(metadata));
        "
      >
        <template #title="_props">
          <slot name="title" v-bind="_props" />
        </template>
      </MetadataStringYesNoComment>
      <MetadataStringComp
        v-else
        v-model="metadata"
        :label="metadata.key"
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
          emit('update:metadata', metadata);
          emit('update:input', metadataToInput(metadata));
        "
      >
        <template #title="_props">
          <slot name="title" v-bind="_props" />
        </template>
      </MetadataStringComp>
    </template>
  </GenericMetadataForm>
</template>

<script lang="ts" setup>
import { DocumentType, type MetadataInput } from "@/model/generated/graphql";

import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import {
  metadataToInput,
  type FilterOperation,
  type MetadataInfo,
  type MetadataString,
  type WithValue,
} from "@/utils/MetadataOperation";
import MetadataStringYesNoComment from "../metadata/MetadataYesNoComment.vue";
import MetadataStringComp from "../metadata/MetadataString.vue";
import GenericMetadataForm from "@/composable/GenericMetadataForm.vue";
import { ref } from "vue";
import { watch } from "vue";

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

const selection = ref(null);

const metadata = ref<WithValue<MetadataString> & MetadataInfo>(
  props.metadata ?? {
    type: "String",
    key: "recommendation",
    value: props.value ?? "",
    supportsComparison: false,
    optional: false,
  },
);
watch(props, () => {
  if (props.metadata) {
    metadata.value = props.metadata;
  } else {
    selection.value = null;
    metadata.value.value = props.value as typeof metadata.value.value;
  }
});
</script>
