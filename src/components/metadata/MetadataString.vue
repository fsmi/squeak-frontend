<template>
  <div>
    <inline-edit
      v-if="!items"
      :label="texts?.label"
      variant="outlined"
      :model-value="data.value"
      :rules="rules"
      :validate-on="validateOn"
      @update:model-value="
        data.value = $event;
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
        data.value = $event;
        emit('update:metadata', data);
      "
    />
    <v-tooltip
      v-if="tooltip"
      activator="parent"
      :text="tooltip === 'description' ? texts?.desc : texts?.question"
    >
    </v-tooltip>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import type { MetadataString, WithValue } from "@/utils/MetadataOperation";
import { ref } from "vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import InlineEdit from "@/components/core/inlineEdit.vue";

const $i18n = useI18n();
const props = defineProps<
  {
    metadata: WithValue<MetadataString, true>;
  } & Omit<CommonMetadataDiplay<T>, "labels">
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
