<template>
  <v-autocomplete
    v-model="newValue"
    hide-details
    density="compact"
    multiple
    chips
    :closable-chips="isEditing"
    :prepend-inner-icon="modelValue ? mdiPencil : mdiPlus"
    :variant="isEditing ? undefined : 'plain'"
    :readonly="!isEditing"
    v-bind="$attrs"
    @focusout="save"
    @click="() => (isEditing = true)"
    @click:prepend-inner="() => (isEditing = true)"
  >
    <template #chip="scope">
      <slot name="chip" v-bind="scope" />
    </template>
  </v-autocomplete>
</template>

<script setup lang="ts">
import { mdiPencil, mdiPlus } from "@mdi/js";
import { ref } from "vue";

const isEditing = ref<boolean>(false);
const props = defineProps({ modelValue: { type: null, required: true } });
const newValue = ref(props.modelValue);
const emit = defineEmits(["update:modelValue"]);
const save = () => {
  isEditing.value = false;
  if (
    JSON.stringify(newValue.value.sort()) ===
    JSON.stringify(Array.of(...props.modelValue).sort())
  )
    return;
  emit("update:modelValue", newValue.value);
};
</script>
