<template>
  <metadata-list
    v-if="metadata.type === 'List'"
    :items="metadata"
    :label="key"
    @update="emit('update', $event)"
  />
  <metadata-tupel
    v-else-if="metadata.type === 'Tuple'"
    :items="metadata"
    :label="key"
    @update="emit('update', $event)"
  />
  <MetadataPrimitive
    v-else
    :metadata="metadata"
    :label="key"
    @update="emit('update', $event)"
  />
</template>

<script setup lang="ts">
import {
  Metadata,
  ValueInnerMetadata,
  WithValueMetadata,
} from "~/utils/MetadataOperation";
import MetadataPrimitive from "./MetadataPrimitive.vue";

const props = defineProps({
  metadata: {
    type: Object as () => WithValueMetadata | ValueInnerMetadata<boolean>,
    required: true,
  },
});
const emit = defineEmits<{
  (
    event: "update",
    data: WithValueMetadata | ValueInnerMetadata<boolean>
  ): void;
}>();

let key = computed(() => (props.metadata as Metadata).key);
</script>
