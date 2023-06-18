<template>
  <v-select
    ref="select"
    v-model="newValue"
    hide-details
    v-bind="$attrs"
    variant="plain"
    :prepend-inner-icon="modelValue ? mdiPencil : mdiPlus"
    @update:model-value="save"
    @click:prepend-inner="() => ($refs.select as HTMLElement).focus()"
  />
</template>

<script setup lang="ts">
import { mdiPencil, mdiPlus } from "@mdi/js";
import { ref } from "vue";

const props = defineProps({ modelValue: { type: null, required: true } });
const newValue = ref(props.modelValue);
const emit = defineEmits(["update:modelValue"]);
const save = () => {
  if (newValue.value === props.modelValue) return;
  emit("update:modelValue", newValue.value);
};
</script>
