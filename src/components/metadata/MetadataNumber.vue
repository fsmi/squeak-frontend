<template>
  <slot
    name="title"
    :label="$t(`metadata.${props.label}.label`)"
    :question="$t(`metadata.${props.label}.question`)"
  />
  <div>
    <inline-edit
      v-if="!items"
      :model-value="model.value?.toString()"
      :label="texts?.label"
      variant="outlined"
      type="number"
      :rules="rules"
      :validate-on="validateOn"
      :density="density"
      :disabled="displayOnly || disabled"
      :readonly="readonly"
      :hide-details="hideDetails"
      :clearable="clearable"
      @click:clear="emit('update:clear')"
      @update:model-value="
        model.value = Number($event);
        emit('update:metadata', model);
      "
    />
    <v-combobox
      v-else
      v-model="model.value"
      :label="texts?.label"
      :hide-details="hideDetails"
      variant="outlined"
      :items="items"
      :rules="rules"
      :validate-on="validateOn"
      :density="density"
      :disabled="displayOnly || disabled"
      :readonly="readonly"
      :clearable="clearable"
      @click:clear="emit('update:clear')"
      @update:model-value="
        model.value = Number($event);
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
import InlineEdit from "@/components/core/inlineEdit.vue";
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import type { MetadataNumber, WithValue } from "@/utils/MetadataOperation";
import { computed } from "vue";
import { useI18n } from "vue-i18n";

const $i18n = useI18n();
const model = defineModel<WithValue<MetadataNumber>>({ required: true });
const props = defineProps<Omit<CommonMetadataDiplay<number>, "labels">>();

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
