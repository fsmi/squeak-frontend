<template>
  <MetadataString
    v-if="model.type === 'String'"
    v-model="model"
    :label="label"
    v-bind="$attrs"
    @update:metadata="emitUpdate"
  />
  <MetadataNumber
    v-if="model.type === 'Int' || model.type === 'Float'"
    v-model="model"
    :label="label"
    v-bind="$attrs"
    @update:metadata="emitUpdate"
  />
  <MetadataBoolean
    v-else-if="model.type === 'Boolean'"
    v-model="model"
    :label="label"
    v-bind="$attrs"
    @update:metadata="emitUpdate"
  />
</template>

<script setup lang="ts">
import {
  isValidMetadata,
  type MetadataPrimitive,
  type WithValue,
} from "@/utils/MetadataOperation";
import MetadataString from "./MetadataString.vue";
import MetadataNumber from "./MetadataNumber.vue";
import MetadataBoolean from "./MetadataBoolean.vue";

const model = defineModel<WithValue<MetadataPrimitive, true>>({
  required: true,
});
defineProps({
  label: {
    type: String,
    default: undefined,
    required: false,
  },
});

const emitUpdate = (data: WithValue<MetadataPrimitive, true>) => {
  if (isValidMetadata(data)) {
    emit("update:metadata", data);
  }
};

const emit = defineEmits<{
  (event: "update:metadata", data: WithValue<MetadataPrimitive>): void;
}>();
</script>
