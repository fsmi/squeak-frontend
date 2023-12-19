<template>
  <MetadataList
    v-if="metadata.type === 'List'"
    :items="metadata"
    :label="label ?? key"
    :labels="labels"
    v-bind="$attrs"
    @update:metadata="emit('update:metadata', $event)"
  />
  <MetadataTuple
    v-else-if="metadata.type === 'Tuple'"
    :items="metadata"
    :label="label ?? key"
    :labels="labels"
    v-bind="$attrs"
    @update:metadata="emit('update:metadata', $event)"
  />
  <MetadataPrimitive
    v-else
    :metadata="metadata"
    :label="label ?? key"
    v-bind="$attrs"
    @update:metadata="emit('update:metadata', $event)"
  />
</template>

<script setup lang="ts">
import type {
  InnerMetadata,
  Metadata,
  WithValue,
} from "@/utils/MetadataOperation";
import { computed } from "vue";
import MetadataList from "./MetadataList.vue";
import MetadataTuple from "./MetadataTuple.vue";
import MetadataPrimitive from "./MetadataPrimitive.vue";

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
