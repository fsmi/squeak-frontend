<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-combobox
      v-model="model"
      :label="label"
      :prepend-inner-icon="model ? mdiPencil : mdiPlus"
      variant="outlined"
      chips
      multiple
      v-bind="$attrs"
    />
  </div>
</template>
<script setup lang="ts" generic="T">
import { mdiPencil, mdiPlus } from "@mdi/js";

defineProps<{
  label: string;
  tooltip?: string;
}>();
const model = defineModel<T[]>({ required: true });
</script>
