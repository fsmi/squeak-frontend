<template>
  <div>
    <core-inline-edit
      v-if="!items"
      :label="texts?.label"
      variant="outlined"
      :model-value="metadata.value"
      @update:model-value="metadata.value = $event; emit('update:metadata', metadata)"
      :rules="rules"
      :validate-on="validateOn"
    />
    <v-combobox
      v-else
      :label="texts?.label"
      :model-value="metadata.value"
      hide-details
      density="compact"
      :items="items"
      :rules="rules"
      :validate-on="validateOn"
      @update:model-value="metadata.value = $event; emit('update:metadata', metadata)"
    />
    <v-tooltip 
      v-if="tooltip"
      activator="parent"
      :text="tooltip === 'description' ? texts?.desc : texts?.question">
    </v-tooltip>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
import type { MetadataString, WithValue } from "~/utils/MetadataOperation";
import type { CommonMetadataDiplay } from "~/utils/MetadataForm";

const { $i18n } = useNuxtApp();
const props = defineProps<{
  metadata: WithValue<MetadataString, true>
} & Omit<CommonMetadataDiplay<T>, 'labels'>>();

const texts = computed(() => {
  return props.label ? {
    label: $i18n.t(`metadata.label.${props.label}`),
    question: $i18n.t(`metadata.question.${props.label}`),
    desc: $i18n.t(`metadata.description.${props.label}`)
  } : undefined
})

const emit = defineEmits<{
  (event: "update:metadata", data: typeof props.metadata): void;
}>();
</script>
