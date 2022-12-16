<template>
  <v-select
    v-if="isEditing"
    v-model="newValue"
    hide-details
    autofocus
    v-bind="$attrs"
    @focusout="save"
    @update:model-value="save"
  />
  <span v-else @click="() => (isEditing = true)">
    <v-icon :icon="mdiPencil" />
    {{ $attrs.items?.find((le) => le.id === modelValue).displayName }}
  </span>
</template>

<script setup lang="ts">
import { mdiPencil } from "@mdi/js";
import { ref } from "vue";
const isEditing = ref<boolean>(false);
const props = defineProps({ modelValue: { type: null, required: true } });
const newValue = ref(props.modelValue);
const emit = defineEmits(["update:modelValue"]);
const save = () => {
  if (!isEditing.value) {
    return;
  }
  isEditing.value = false;
  if (newValue.value === props.modelValue) {
    return;
  }
  emit("update:modelValue", newValue.value);
};
</script>
