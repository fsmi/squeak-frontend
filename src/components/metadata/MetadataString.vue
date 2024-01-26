<template>
  <slot
    name="title"
    :label="$t(`metadata.${props.label}.label`)"
    :question="$t(`metadata.${props.label}.question`)"
  />
  <div>
    <slot
      :model="model"
      :texts="texts"
      :update="
        (value: string | undefined) => {
          model.value = value;
          emit('update:metadata', model);
        }
      "
      :props="props"
    >
      <inline-edit
        v-if="!items"
        :model-value="model.value"
        :label="texts?.label"
        variant="outlined"
        :rules="rules"
        :validate-on="validateOn"
        @update:model-value="
          model.value = $event;
          emit('update:metadata', model);
        "
      />
      <v-combobox
        v-else
        v-model="model.value"
        :label="texts?.label"
        hide-details
        variant="outlined"
        density="compact"
        :items="items"
        :rules="rules"
        :validate-on="validateOn"
        @update:model-value="
          model.value = $event;
          emit('update:metadata', model);
        "
      />
    </slot>
    <v-tooltip
      activator="parent"
      :text="tooltip === 'description' ? texts?.desc : texts?.question"
      :disabled="!tooltip"
    />
  </div>
</template>

<script setup lang="ts" generic="T extends string">
import type { CommonMetadataDiplay } from "@/utils/MetadataForm";
import type { MetadataString, WithValue } from "@/utils/MetadataOperation";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import InlineEdit from "../core/inlineEdit.vue";

const $i18n = useI18n();
const model = defineModel<WithValue<MetadataString, true>>({ required: true });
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
}>();
</script>
