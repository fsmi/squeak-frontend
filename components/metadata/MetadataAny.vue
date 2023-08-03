<template>
  <metadata-list
    v-if="metadata.type === 'List'"
    :items="metadata"
    :label="key"
    @update="emit('update', $event)"
  />
  <metadata-tupel
    v-else-if="metadata.type === 'Tupel'"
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
import { InnerMetadata, Metadata } from "~/plugins/metadata";
import MetadataPrimitive from "./MetadataPrimitive.vue";

const props = defineProps({
  metadata: {
    type: Object as () => Metadata | InnerMetadata,
    required: true,
  },
});
const emit = defineEmits<{
  (event: "update", data: Required<typeof props.metadata>): void;
}>();

let key = computed(() =>
  Object.hasOwn(props.metadata, "key") ? (props.metadata as Metadata).key : ""
);
</script>
