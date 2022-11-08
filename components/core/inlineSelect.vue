<template>
  <v-select
    v-model="newValue"
    hide-details
    autofocus
    v-if="isEditing"
    @focusout="save"
    @update:modelValue="save"
    v-bind="$attrs"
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
const props = defineProps(["modelValue"]);
const newValue = ref(props.modelValue);
const emit = defineEmits(["update:modelValue"]);
const save = () => {
  if (!isEditing.value) return;
  isEditing.value = false;
  if (newValue.value === props.modelValue) return;
  emit("update:modelValue", newValue.value);
};
</script>
