<template>
  <div>
    <v-tooltip v-if="!!tooltip" activator="parent" :text="tooltip" location="end" />
  <v-checkbox
    :label="label"
    v-model="model"
    @update:model-value="emit('update', $event ?? false)"
    v-bind="$attrs"
  />
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps<{ checked?: boolean; label?: string; tooltip?: string }>();
const model = ref(props.checked)

const emit = defineEmits<{
  (e: "update", v: boolean): void
}>();
</script>