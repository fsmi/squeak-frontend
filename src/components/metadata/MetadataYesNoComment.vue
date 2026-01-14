<template>
  <slot
    name="title"
    :label="$t(`metadata.${props.label}.label`)"
    :question="$t(`metadata.${props.label}.question`)"
  />
  <slot
    :model="model"
    :texts="texts"
    :update="
      (value: string | undefined) => {
        model.value = value ?? '';
        emit('update:metadata', model);
      }
    "
    :props="props"
  >
    <YesNoCommentForm
      v-model:selection="selection"
      :label="texts?.label"
      :tooltip="tooltip === 'description' ? texts?.desc : texts?.question"
      variant="outlined"
      :rules="rules"
      :validate-on="validateOn"
      :disabled="displayOnly || disabled"
      :readonly="readonly"
      :hide-details="hideDetails"
      :apply-comment-rules="applyCommentRules"
      :clearable="clearable"
      @click:clear="
        selection = null;
        model.value = '';
        emit('update:clear');
      "
      @update:model-value="
        model.value = $event;
        emit('update:metadata', model);
      "
    />
  </slot>
</template>

<script setup lang="ts" generic="T extends string">
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import type { MetadataString, WithValue } from "@/utils/MetadataOperation";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import YesNoCommentForm from "../form/YesNoCommentForm.vue";

const $i18n = useI18n();
const model = defineModel<WithValue<MetadataString>>({ required: true });
const props = defineProps<
  Omit<CommonMetadataDiplay<T>, "labels"> & { applyCommentRules?: boolean }
>();
const selection = defineModel<string | null>("selection", {
  default: null,
  required: false,
});
const texts = computed(() => {
  return props.label
    ? {
        label: $i18n.t(`metadata.${props.label}.label`),
        question: $i18n.t(`metadata.${props.label}.question`),
        desc: $i18n.t(`metadata.${props.label}.description`),
      }
    : undefined;
});

const emit = defineEmits<{
  (event: "update:metadata", data: typeof model.value): void;
  (event: "update:clear"): void;
}>();
</script>
