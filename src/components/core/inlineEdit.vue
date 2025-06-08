<template>
  <v-text-field
    :model-value="init"
    hide-details
    density="compact"
    :variant="isEditing ? undefined : 'plain'"
    :readonly="!isEditing"
    :prepend-inner-icon="modelValue ? mdiPencil : mdiPlus"
    v-bind="$attrs"
    @keydown.stop
    @focusout="save"
    @keyup.enter="save"
    @click="() => (isEditing = true)"
    @click:clear="
      () => {
        isEditing = true;
        newValue = undefined;
        console.log('clear', newValue);
        save();
      }
    "
    @click:prepend-inner="() => (isEditing = true)"
    @update:model-value="newValue = $event"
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

// This needs to be this way, maybe a two-way computed ref. init -> react to language changes, newValue -> model value
const newValue = ref(props.modelValue);
const init = computed(() => props.modelValue);
const emit = defineEmits(["update:modelValue"]);
const save = () => {
  if (!isEditing.value) return;
  isEditing.value = false;
  if (newValue.value === props.modelValue && newValue.value !== undefined)
    return;
  console.log("update", newValue);
  emit("update:modelValue", newValue.value);
};
</script>
