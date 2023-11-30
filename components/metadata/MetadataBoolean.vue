<template>
  <div>
    <v-switch
      v-if="!checkbox"
      :label="texts?.label"
      variant="outlined"
      :model-value="data.value"
      :rules="rules"
      :validate-on="validateOn"
      @update:model-value="
        data.value = !!$event;
        emit('update:metadata', data);
      "
    />
    <v-checkbox
      v-else
      :label="texts?.label"
      :model-value="data.value"
      hide-details
      variant="outlined"
      density="compact"
      :rules="rules"
      :validate-on="validateOn"
      @update:model-value="
        data.value = !!$event;
        emit('update:metadata', data);
      "
    />
    <v-tooltip
      v-if="tooltip"
      activator="parent"
      :text="tooltip === 'description' ? texts?.desc : texts?.question"
    />
  </div>
</template>

<script setup lang="ts">
import { CommonMetadataDiplay } from "~/utils/MetadataForm";
import { MetadataBool, WithValue } from "~/utils/MetadataOperation";

const { $i18n } = useNuxtApp();
const props = defineProps<
  {
    metadata: WithValue<MetadataBool, true>;
    checkbox?: boolean;
  } & Omit<CommonMetadataDiplay, "labels">
>();

const texts = computed(() => {
  return props.label
    ? {
        label: $i18n.t(`metadata.label.${props.label}`),
        question: $i18n.t(`metadata.question.${props.label}`),
        desc: $i18n.t(`metadata.description.${props.label}`),
      }
    : undefined;
});

const data = ref(props.metadata);

const emit = defineEmits<{
  (event: "update:metadata", data: typeof props.metadata): void;
}>();
</script>
