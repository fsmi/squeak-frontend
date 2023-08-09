<template>
  <metadata-string
    v-if="metadata.type === 'String'"
    :label="label"
    :metadata="metadata"
    @update="emitUpdate"
  />
  <metadata-number
    v-if="metadata.type === 'Int' || metadata.type === 'Float'"
    :label="label"
    :metadata="metadata"
    @update="emitUpdate"
  />
  <metadata-boolean
    v-else-if="metadata.type === 'Boolean'"
    :label="label"
    :metadata="metadata"
    @update="emitUpdate"
  />
</template>

<script setup lang="ts">
import {MetadataPrimitive, WithValueMetadataPrimitive } from "~/utils/MetadataOperation";

const props = defineProps({
  metadata: {
    type: Object as () => WithValueMetadataPrimitive<true>,
    required: true,
  },
  label: {
    type: Object as () => string,
    default: undefined,
    required: false,
  },
});

const emitUpdate = (data: MetadataPrimitive | WithValueMetadataPrimitive) => {
  if (isValidMetadata(data)) {
    emit('update', data)
  } 
}

const emit = defineEmits<{
  (event: "update", data: WithValueMetadataPrimitive): void;
}>();
</script>
