<template>
  <v-text-field
    :label="label"
    :model-value="model"
    :density="undefined"
    :prepend-inner-icon="model ? mdiPencil : mdiPlus"
    variant="outlined"
    v-bind="$attrs"
    @update:model-value="model = $event"
    @focusout="save"
    @keyup.enter="save"
    @click="() => (isEditing = true)"
    @click:prepend-inner="() => (isEditing = true)"
  />
</template>
<script setup lang="ts">
import { ref } from 'vue';
import { mdiPencil, mdiPlus } from '@mdi/js';

const props = defineProps<{ label: string, comment?: string | null }>();
const model = ref(props.comment)
const isEditing = ref<boolean>(false);

const emit = defineEmits<{
  (e: "update", v: string): void
}>();
const save = () => {
  if (!isEditing.value) return;
  isEditing.value = false;
  emit("update", model.value ?? '');
};
</script>