<template>
  <metadata-string
    v-if="metadata.type === 'String'"
    :label="label"
    :metadata="metadata"
    @update:metadata="emitUpdate"
    v-bind="$attrs"
  />
  <metadata-number
    v-if="metadata.type === 'Int' || metadata.type === 'Float'"
    :label="label"
    :metadata="metadata"
    @update:metadata="emitUpdate"
    v-bind="$attrs"
  />
  <metadata-boolean
    v-else-if="metadata.type === 'Boolean'"
    :label="label"
    :metadata="metadata"
    @update:metadata="emitUpdate"
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
import { MetadataPrimitive, WithValue } from "~/utils/MetadataOperation";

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
