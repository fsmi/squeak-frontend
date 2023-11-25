<template>
  <div>
    <inline-edit
    v-if="!items"
    :label="texts?.label"
    variant="outlined"
    :model-value="metadata.value"
    type="number"
    :rules="rules"
    :validate-on="validateOn"
    @update:model-value="metadata.value = Number($event); emit('update:metadata', metadata);"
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
    @update:model-value="metadata.value = Number($event); emit('update:metadata', metadata);"
  />
  <v-tooltip 
    v-if="tooltip"
    activator="parent"
    :text="tooltip === 'description' ? texts?.desc : texts?.question" />
  </div>
</template>

<script setup lang="ts">
import InlineEdit from "~/components/core/inlineEdit.vue";
import { MetadataNumber, WithValue } from "~/utils/MetadataOperation";
import type { CommonMetadataDiplay } from "~/utils/MetadataForm";

const { $i18n } = useNuxtApp();
const props = defineProps<{
  metadata: WithValue<MetadataNumber, true>;
} & Omit<CommonMetadataDiplay<number>, 'labels'>>();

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
