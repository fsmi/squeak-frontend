<template>
  <div>
    <v-switch
    v-if="!checkbox"
    :label="texts?.label"
    variant="outlined"
    :model-value="metadata.value"
    @update:model-value="metadata.value = !!$event;emit('update:metadata', metadata);"
  />
  <v-checkbox
    v-else
    :label="texts?.label"
    :model-value="metadata.value"
    hide-details
    density="compact"
    @update:model-value="metadata.value = !!$event;emit('update:metadata', metadata);"
  />
  <v-tooltip 
    v-if="tooltip"
    activator="parent"
    :text="tooltip === 'description' ? texts?.desc : texts?.question" />
  </div>
</template>

<script setup lang="ts">
import { MetadataBool, WithValue } from "~/utils/MetadataOperation";

const { $i18n } = useNuxtApp()
const props = defineProps<{
  metadata: WithValue<MetadataBool, true>;
  label?: string;
  checkbox?: boolean;
  tooltip?: 'question' | 'description';
}>();

const texts = computed(() => {
  return props.label ? {
    label: $i18n.t(`metadata.label.${props.label}`),
    question: $i18n.t(`metadata.question.${props.label}`),
    desc: $i18n.t(`metadata.description.${props.label}`)
  } : undefined
});

const emit = defineEmits<{
  (event: "update:metadata", data: typeof props.metadata): void;
}>();
</script>
