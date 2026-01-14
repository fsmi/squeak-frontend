<template>
  <slot
    name="title"
    :label="$t(`metadata.${props.label}.label`)"
    :question="$t(`metadata.${props.label}.question`)"
  />
  <div>
    <v-switch
      v-if="!checkbox"
      v-model="model.value"
      :label="texts?.label"
      variant="outlined"
      :rules="rules"
      :validate-on="validateOn"
      :density="density"
      :disabled="displayOnly || disabled"
      :readonly="readonly"
      :hide-details="hideDetails"
      :clearable="clearable"
      @click:clear="emit('update:clear')"
      @update:model-value="
        model.value = !!$event;
        emit('update:metadata', model);
      "
    />
    <v-checkbox
      v-else
      v-model="model.value"
      :label="texts?.label"
      variant="outlined"
      :rules="rules"
      :validate-on="validateOn"
      :density="density"
      :disabled="displayOnly || disabled"
      :readonly="readonly"
      :hide-details="hideDetails"
      :clearable="clearable"
      @click:clear="emit('update:clear')"
      @update:model-value="
        model.value = !!$event;
        emit('update:metadata', model);
      "
    />
    <v-tooltip
      activator="parent"
      :text="tooltip === 'description' ? texts?.desc : texts?.question"
      :disabled="!tooltip"
    />
  </div>
</template>

<script setup lang="ts">
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import type { MetadataBool, WithValue } from "@/utils/MetadataOperation";
import { computed } from "vue";
import { useI18n } from "vue-i18n";

const $i18n = useI18n();
const model = defineModel<WithValue<MetadataBool>>({ required: true });
const props = defineProps<
  {
    checkbox?: boolean;
  } & Omit<CommonMetadataDiplay<boolean>, "labels">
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

const emit = defineEmits<{
  (event: "update:metadata", data: typeof model.value): void;
  (event: "update:clear"): void;
}>();
</script>
