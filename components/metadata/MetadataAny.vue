<template>
  <metadata-list
    v-if="metadata.type === 'List'"
    :items="metadata"
    :label="label ?? key"
    :labels="labels"
    @update:metadata="emit('update:metadata', $event)"
    v-bind="$attrs"
  />
  <metadata-tuple
    v-else-if="metadata.type === 'Tuple'"
    :items="metadata"
    :label="label ?? key"
    :labels="labels"
    @update:metadata="emit('update:metadata', $event)"
    v-bind="$attrs"
  />
  <metadata-primitive
    v-else
    :metadata="metadata"
    :label="label ?? key"
    @update:metadata="emit('update:metadata', $event)"
    v-bind="$attrs"
  />
</template>

<script setup lang="ts">
import { InnerMetadata, Metadata, WithValue } from "~/utils/MetadataOperation";

const props = defineProps<{
  metadata: WithValue<Metadata<true>> | InnerMetadata<true, boolean>;
  label?: string;
  labels?: string[];
}>();
const emit = defineEmits<{
  (
    event: "update:metadata",
    data: WithValue<Metadata<true>> | InnerMetadata<true, boolean>,
  ): void;
}>();

const key = computed(() => (props.metadata as Metadata).key);
</script>
