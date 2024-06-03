<template>
  <MetadataList
    v-if="model.type === 'List'"
    v-model="model"
    :label="label ?? key"
    :labels="labels"
    v-bind="$attrs"
    @update:metadata="emit('update:metadata', $event)"
  />
  <MetadataTuple
    v-else-if="model.type === 'Tuple'"
    v-model="model"
    :label="label ?? key"
    :labels="labels"
    v-bind="$attrs"
    @update:metadata="emit('update:metadata', $event)"
  />
  <MetadataPrimitive
    v-else-if="isMetadataPrimitive(model)"
    v-model="model"
    :label="label ?? key"
    v-bind="$attrs"
    @update:metadata="emit('update:metadata', $event)"
  />
</template>

<script setup lang="ts">
import type {
  InnerMetadata,
  Metadata,
  MetadataPrimitive as MPrim,
  WithValue,
} from "@/utils/MetadataOperation";
import { computed } from "vue";
import MetadataList from "./MetadataList.vue";
import MetadataTuple from "./MetadataTuple.vue";
import MetadataPrimitive from "./MetadataPrimitive.vue";
const model = defineModel<WithValue<Metadata | InnerMetadata>>({
  required: true,
});
defineProps<{
  label?: string;
  labels?: string[];
}>();

function isMetadataPrimitive(
  v: WithValue<InnerMetadata | Metadata>,
): v is WithValue<MPrim> {
  return v.type !== "List" && v.type !== "Tuple";
}
const emit = defineEmits<{
  (event: "update:metadata", data: WithValue<Metadata | InnerMetadata>): void;
}>();

const key = computed(() => (model.value as Metadata).key);
</script>
