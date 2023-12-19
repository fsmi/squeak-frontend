<template>
  <div>
    <inline-edit
      v-if="!items"
      :label="texts?.label"
      variant="outlined"
      :model-value="data.value"
      type="number"
      :rules="rules"
      :validate-on="validateOn"
      @update:model-value="
        data.value = Number($event);
        emit('update:metadata', data);
      "
    />
    <v-combobox
      v-else
      :label="texts?.label"
      :model-value="data.value"
      hide-details
      variant="outlined"
      density="compact"
      :items="items"
      :rules="rules"
      :validate-on="validateOn"
      @update:model-value="
        data.value = Number($event);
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
import InlineEdit from "@/components/core/inlineEdit.vue";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import type { MetadataNumber, WithValue } from "@/utils/MetadataOperation";
import { ref } from "vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";

const $i18n = useI18n();
const props = defineProps<
  {
    metadata: WithValue<MetadataNumber, true>;
  } & Omit<CommonMetadataDiplay<number>, "labels">
>();

const texts = computed(() => {
  return props.label
    ? {
        label: $i18n.t(`metadata.${props.label}.label`),
        question: $i18n.t(`metadata.${props.label}.question`),
        desc: $i18n.t(`metadata.${props.label}.description`),
      }
    : undefined;
});

const data = ref(props.metadata);

const emit = defineEmits<{
  (event: "update:metadata", data: typeof props.metadata): void;
}>();
</script>
