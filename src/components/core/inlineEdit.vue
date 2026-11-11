<template>
  <v-text-field
    v-if="type === undefined || type === 'text'"
    :model-value="init"
    hide-details
    density="compact"
    :variant="isEditing ? undefined : 'plain'"
    v-bind="$attrs"
    @keydown.stop
    @focusin="() => (isEditing = true)"
    @focusout="save"
    @keyup.enter="save"
    @click="() => (isEditing = true)"
    @click:clear="() => reset()"
    @click:prepend-inner="() => (isEditing = true)"
    @update:model-value="
      ($event) => {
        newValue = $event;
        emit('update:edittedValue', $event);
      }
    "
  >
    <template
      v-if="!$slots.prependInner && !('prepend-inner-icon' in $attrs)"
      #prepend-inner
    >
      <v-icon :icon="modelValue ? mdiPencil : mdiPlus" tabindex="-1" />
    </template>
    <!-- @vue-skip `#[name]` is an implictly typed any. This is intended as we cannot infer anything on this type -->
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData" />
    </template>
  </v-text-field>
  <v-number-input
    v-else
    :model-value="numberInputValue"
    hide-details
    density="compact"
    :variant="isEditing ? undefined : 'plain'"
    v-bind="$attrs"
    @keydown.stop
    @focusin="() => (isEditing = true)"
    @focusout="save"
    @keyup.enter="save"
    @click="() => (isEditing = true)"
    @click:clear="() => reset()"
    @click:prepend-inner="() => (isEditing = true)"
    @update:model-value="
      ($event) => {
        if ($event != null) {

          // Only send model-value update when not editing (only triggered by spinner buttons)
          if (!isEditing && newValue != `${$event}`) {
            emit('update:modelValue', `${$event}`);
          }
          newValue = `${$event}`;
          emit('update:edittedValue', `${$event}`);
        }
      }
    "
  >
    <template
      v-if="!$slots.prependInner && !('prepend-inner-icon' in $attrs)"
      #prepend-inner
    >
      <v-icon :icon="modelValue ? mdiPencil : mdiPlus" tabindex="-1" />
    </template>
    <!-- @vue-skip `#[name]` is an implictly typed any. This is intended as we cannot infer anything on this type -->
    <template v-for="(_, name) in $slots" #[name]="slotData">
      <slot :name="name" v-bind="slotData" />
    </template>
  </v-number-input>
</template>

<script setup lang="ts">
import { mdiPencil, mdiPlus } from "@mdi/js";
import { computed, ref, watch } from "vue";

const isEditing = ref<boolean>(false);
const props = defineProps<{
  modelValue: string | undefined;
  type?: "number" | "text";
}>();

// This needs to be this way, maybe a two-way computed ref. init -> react to language changes, newValue -> model value
const newValue = ref(props.modelValue);
const init = computed(() => props.modelValue);
// Keep the intermediate editing value in sync with the prop whenever the
// input is not being edited, so the number input's model-value stays stable
// across save/blur (no stale re-emits) while external changes are reflected.
watch(init, (value) => {
  if (!isEditing.value) newValue.value = value;
});
// While editing, the intermediate value (newValue) drives the number input,
// so consecutive +/- control clicks accumulate. Otherwise the (formatted)
// prop value is used.
const numberInputValue = computed(() => Number(newValue.value ?? init.value));
const emit = defineEmits<{
  (e: "update:modelValue", v: string | undefined): void;
  (e: "update:edittedValue", v: string | undefined): void;
}>();
const save = () => {
  if (!isEditing.value) return;
  isEditing.value = false;
  if (newValue.value === props.modelValue && newValue.value !== undefined)
    return;
  emit("update:modelValue", newValue.value);
};
const reset = () => {
  isEditing.value = true;
  newValue.value = undefined;
  save();
};

defineExpose({ reset });
</script>
