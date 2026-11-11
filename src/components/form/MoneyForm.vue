<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <inline-edit
      min-width="calc(32px + 5ch)"
      :model-value="text"
      class="h-full"
      variant="outlined"
      type="number"
      :step="0.1"
      pattern="[0-9]+\.[0-9]{2}"
      control-variant="stacked"
      density="comfortable"
      suffix="€"
      hide-details="auto"
      :rules="rules"
      :min="Number(min)"
      :max="Number(max)"
      :precision="2"
      v-bind="$attrs"
      center-affix
      @update:model-value="
        ($event: string | undefined) => {
          const value = Number($event);
          if (value >= Number(min) && value <= Number(max)) {
            const moneyValue = Math.round(toMoneyValue(value)[0]);
            // TODO: Currently those two lines need to be this way.. Otherwise the model is not updated as expected
            model = moneyValue;
            emit('update:model-value', moneyValue);
          }
        }
      "
    >
      <template #prepend-inner />
    </inline-edit>
  </div>
</template>
<script setup lang="ts">
import {
  moneyValueToHumanReadableString,
  toMoneyValue,
} from "@/utils/DataParsingService";
import { computed } from "vue";
import InlineEdit from "../core/inlineEdit.vue";

const props = withDefaults(
  defineProps<{
    modelValue?: number;
    rules?: ((value: string) => boolean | string)[];
    minimum?: number;
    maximum?: number;
    label?: string;
    tooltip?: string;
  }>(),
  {
    modelValue: 0,
    rules: () => [] as ((value: string) => boolean | string)[],
    minimum: -Number.MAX_VALUE,
    maximum: Number.MAX_VALUE,
    label: undefined,
    tooltip: undefined,
  },
);

const emit = defineEmits<{
  (e: "update:model-value", d: number): void;
}>();

const model = defineModel<number>({ default: 0 });
if (props.modelValue && model.value == 0) {
  model.value = props.modelValue;
}
const text = computed(() => moneyValueToHumanReadableString(model.value));

const min = computed(() => moneyValueToHumanReadableString(props.minimum));
const max = computed(() => moneyValueToHumanReadableString(props.maximum));
</script>
