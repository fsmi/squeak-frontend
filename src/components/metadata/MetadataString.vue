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
      :clear="() => emit('update:clear')"
      :update="
        (value: string | undefined) => {
          model.value = value ?? '';
          emit('update:metadata', model);
        }
      "
      :props="props"
    >
      <inline-edit
        v-if="!items && !area"
        :model-value="model.value"
        :label="texts?.label"
        variant="outlined"
        :rules="rules"
        :validate-on="validateOn"
        :density="density"
        :disabled="displayOnly || disabled"
        :readonly="readonly"
        :hide-details="hideDetails"
        :clearable="clearable"
        v-bind="$attrs"
        @click:clear="emit('update:clear')"
        @update:model-value="
          model.value = $event ?? '';
          emit('update:metadata', model);
        "
      />
      <v-textarea
        v-else-if="!items && area"
        :model-value="model.value"
        :label="texts?.label"
        variant="outlined"
        :rules="rules"
        :validate-on="validateOn"
        :density="density"
        :disabled="displayOnly || disabled"
        :readonly="readonly"
        :hide-details="hideDetails"
        :clearable="clearable"
        v-bind="$attrs"
        @click:clear="emit('update:clear')"
        @update:model-value="
          model.value = $event;
          emit('update:metadata', model);
        "
      />
      <v-combobox
        v-else-if="custom"
        v-model="model.value"
        :label="texts?.label"
        variant="outlined"
        :items="items"
        :rules="rules"
        :validate-on="validateOn"
        :density="density"
        :disabled="displayOnly || disabled"
        :readonly="readonly"
        :hide-details="hideDetails"
        :clearable="clearable"
        v-bind="$attrs"
        @click:clear="emit('update:clear')"
        @update:model-value="
          model.value = $event;
          emit('update:metadata', model);
        "
      />
      <template v-else>
        <!-- @vue-expect-error TODO: Fix this generic bound sometimes in the future. T extends string but metadata has only string. -->
        <v-select
          v-model="model.value"
          :label="texts?.label"
          variant="outlined"
          :items="items"
          :rules="rules"
          :validate-on="validateOn"
          :density="density"
          :disabled="displayOnly || disabled"
          :readonly="readonly"
          :hide-details="hideDetails"
          :clearable="clearable"
          v-bind="$attrs"
          @click:clear="emit('update:clear')"
          @update:model-value="
            if ($event) {
              model.value = $event;
              emit('update:metadata', model);
            }
          "
        />
      </template>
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
const model = defineModel<WithValue<MetadataString>>({
  required: true,
});
const props = defineProps<
  Omit<CommonMetadataDiplay<T>, "labels"> & { custom?: boolean; area?: boolean }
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
