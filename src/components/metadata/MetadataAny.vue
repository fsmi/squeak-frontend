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
    v-else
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
  WithValue,
} from "@/utils/MetadataOperation";
import { computed } from "vue";
import MetadataList from "./MetadataList.vue";
import MetadataTuple from "./MetadataTuple.vue";
import MetadataPrimitive from "./MetadataPrimitive.vue";

const model = defineModel<
  WithValue<Metadata<true>> | InnerMetadata<true, boolean>
>({ required: true });
defineProps<{
  label?: string;
  labels?: string[];
}>();
const emit = defineEmits<{
  (
    event: "update:metadata",
    data: WithValue<Metadata<true>> | InnerMetadata<true, boolean>,
  ): void;
}>();

const key = computed(() => (model.value as Metadata).key);
</script>
