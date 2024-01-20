<template>
  <v-text-field
    v-model="newValue"
    hide-details
    density="compact"
    v-bind="$attrs"
    :variant="isEditing ? undefined : 'plain'"
    :readonly="!isEditing"
    :prepend-inner-icon="modelValue ? mdiPencil : mdiPlus"
    @focusout="save"
    @keyup.enter="save"
    @click="() => (isEditing = true)"
    @click:prepend-inner="() => (isEditing = true)"
  >
    <!-- @vue-skip `#[name]` is an implictly typed any. This is intended as we cannot infer anything on this type -->
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData" />
    </template>
  </v-text-field>
</template>

<script setup lang="ts">
import { mdiPencil, mdiPlus } from "@mdi/js";
import { computed } from "vue";
import { ref } from "vue";

const isEditing = ref<boolean>(false);
const props = defineProps({ modelValue: { type: null, required: true } });
const newValue = computed(() => props.modelValue);
const emit = defineEmits(["update:modelValue"]);
const save = () => {
  if (!isEditing.value) return;
  isEditing.value = false;
  if (newValue.value === props.modelValue) return;
  emit("update:modelValue", newValue.value);
};
</script>
