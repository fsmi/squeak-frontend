<template>
  <metadata-string
    v-if="metadata.type === 'String'"
    :label="label"
    :metadata="metadata"
    @update="emit('update', $event)"
  />
  <metadata-number
    v-if="metadata.type === 'Int' || metadata.type === 'Float'"
    :label="label"
    :metadata="metadata"
    @update="emit('update', $event)"
  />
  <metadata-boolean
    v-else-if="metadata.type === 'Boolean'"
    :label="label"
    :metadata="metadata"
    @update="emit('update', $event)"
  />
</template>

<script setup lang="ts">
import { PrimitiveMetadata } from "~/plugins/metadata";
const props = defineProps({
  metadata: {
    type: Object as () => PrimitiveMetadata,
    required: true,
  },
  label: {
    type: Object as () => string,
    default: undefined,
    required: false,
  },
});
const emit = defineEmits<{
  (event: "update", data: Required<typeof props.metadata>): void;
}>();
</script>
