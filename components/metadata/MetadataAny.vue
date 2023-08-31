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
  <metadata-primitive
    v-else
    :metadata="metadata"
    :label="key"
    @update="emit('update', $event)"
  />
</template>

<script setup lang="ts">
import { InnerMetadata, Metadata, WithValue } from "~/utils/MetadataOperation";

const props = defineProps({
  metadata: {
    type: Object as () =>
      | WithValue<Metadata<true>>
      | InnerMetadata<true, boolean>,
    required: true,
  },
});
const emit = defineEmits<{
  (
    event: "update",
    data: WithValue<Metadata<true>> | InnerMetadata<true, boolean>,
  ): void;
}>();

const key = computed(() => (props.metadata as Metadata).key);
</script>
