<template>
  <MetadataString
    v-if="metadata.type === 'String'"
    :label="label"
    :metadata="metadata"
    v-bind="$attrs"
    @update:metadata="emitUpdate"
  />
  <MetadataNumber
    v-if="metadata.type === 'Int' || metadata.type === 'Float'"
    :label="label"
    :metadata="metadata"
    v-bind="$attrs"
    @update:metadata="emitUpdate"
  />
  <MetadataBoolean
    v-else-if="metadata.type === 'Boolean'"
    :label="label"
    :metadata="metadata"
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

defineProps({
  metadata: {
    type: Object as () => WithValue<MetadataPrimitive, true>,
    required: true,
  },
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
