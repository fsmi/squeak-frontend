<template>
  <v-text-field
    v-bind="$attrs"
    :model-value="text"
    class="h-full"
    type="number"
    step="0.1"
    pattern="[0-9]+\.[0-9]{2}"
    hide-spin-buttons
    density="comfortable"
    suffix="€"
    hide-details="auto"
    :rules="rules"
    :min="min()"
    :max="max()"
    @update:model-value="
      emit('update', toMoneyValue(Number($event))[0]);
      model = toMoneyValue(Number($event))[0];
    "
  />
</template>
<script setup lang="ts">
import {
  moneyValueToHumanReadableString,
  toMoneyValue,
} from "@/utils/DataParsingService";
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    rules?: ((value: string) => boolean | string)[];
    negative?: boolean;
    minimum?: number;
    maximum?: number;
  }>(),
  {
    rules: () => [] as ((value: string) => boolean | string)[],
    negative: false,
    minimum: undefined,
    maximum: undefined,
  },
);

const emit = defineEmits<{
  (e: "update", d: number): void;
}>();

const model = defineModel<number>({ default: 0 });
const text = computed(() => moneyValueToHumanReadableString(model.value));

const min = () => {
  if (props.minimum) {
    return moneyValueToHumanReadableString(props.minimum);
  }
  if (!props.negative) {
    return "0.00";
  }
  return undefined;
};
const max = () => {
  if (props.maximum) {
    return moneyValueToHumanReadableString(props.maximum);
  }
  return undefined;
};
</script>
