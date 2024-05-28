<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-checkbox
      v-model="model"
      :label="label"
      v-bind="$attrs"
      @update:model-value="emit('update:model-value', $event ?? false)"
    />
  </div>
</template>
<script setup lang="ts">
import { ref } from "vue";

const props = defineProps<{
  checked?: boolean;
  label?: string;
  tooltip?: string;
}>();
const model = ref(props.checked);

const emit = defineEmits<{
  (e: "update:model-value", v: boolean): void;
}>();
</script>
