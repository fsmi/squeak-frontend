<template>
  <div>
    <v-dialog
      width="auto"
      v-bind="$attrs"
      @update:model-value="() => emit('update:modelValue', false)"
    >
      <slot :resolve="resolvePromise" :reject="rejectPromise" />
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const resolve = ref<(value: unknown) => void>(() => null);
const reject = ref<(value: unknown) => void>(() => null);
const emit = defineEmits(["update:modelValue"]);

const open = () => {
  return new Promise((res, rej) => {
    resolve.value = res;
    reject.value = rej;
  });
};

const resolvePromise = (value: unknown) => {
  resolve.value(value);
  emit("update:modelValue", false);
};

const rejectPromise = (value: unknown) => {
  reject.value(value);
  emit("update:modelValue", false);
};
defineExpose({ open });
</script>
