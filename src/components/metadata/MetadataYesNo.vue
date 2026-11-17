<template>
  <slot
    name="title"
    :label="$t(`metadata.${props.label}.label`)"
    :question="$t(`metadata.${props.label}.question`)"
  />
  <slot
    :model="model"
    :texts="texts"
    :clear="
      () => {
        model.value = undefined;
        emit('update:clear');
      }
    "
    :update="
      (value: boolean | undefined) => {
        model.value = value ?? false;
        emit('update:metadata', model);
      }
    "
    :props="props"
  >
    <YesNoForm
      :model-value="model.value"
      :label="texts?.label"
      :tooltip="tooltip === 'description' ? texts?.desc : texts?.question"
      variant="outlined"
      :rules="rules"
      :validate-on="validateOn"
      :disabled="displayOnly || disabled"
      :readonly="readonly"
      :hide-details="hideDetails"
      :density="density"
      :clearable="clearable"
      :manual-error="manualError"
      @click:clear="
        model.value = undefined;
        emit('update:clear');
      "
      @update:model-value="
        model.value = $event;
        emit('update:metadata', model);
      "
    />
  </slot>
</template>

<script setup lang="ts" generic="T extends boolean">
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import type { MetadataBool, WithValue } from "@/utils/MetadataOperation";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import YesNoForm from "../form/YesNoForm.vue";

const $i18n = useI18n();
const model = defineModel<
  Omit<WithValue<MetadataBool>, "value"> & { value: boolean | undefined }
>({ required: true });
const props = defineProps<Omit<CommonMetadataDiplay<T>, "labels">>();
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
