<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-menu :close-on-content-click="false">
      <template #activator="{ props: _props }">
        <inline-edit
          v-model="modelValue"
          :label="label ?? $t(`examAdministration.examDate.label`)"
          variant="outlined"
          :disabled="disabled"
          :density="density"
          v-bind="$attrs"
          @update:model-value="update"
        >
          <template v-if="!disabled" #append-inner="{}">
            <v-btn
              :icon="mdiCalendar"
              v-bind="_props"
              density="compact"
              variant="flat"
            />
          </template>
        </inline-edit>
      </template>
      <template v-if="!disabled" #default="{ isActive }">
        <v-date-picker
          v-bind="props"
          v-model="model"
          show-adjacent-months
          @update:model-value="
            update($event);
            isActive.value = false;
          "
        />
      </template>
    </v-menu>
  </div>
</template>

<script setup lang="ts">
import inlineEdit from "@/components/core/inlineEdit.vue";
import { mdiCalendar } from "@mdi/js";
import { DateTime } from "luxon";
import { $locale } from "@/i18n";
import { computed } from "vue";
import { ref } from "vue";

const props = withDefaults(
  defineProps<{
    date?: DateTime;
    type?: "date" | "time" | "datetime";
    label?: string;
    tooltip?: string;
    disabled?: boolean;
    density?: "compact" | "comfortable";
  }>(),
  {
    date: undefined,
    type: "date",
    pickable: false,
    label: undefined,
    tooltip: undefined,
    density: undefined,
  },
);
const model = ref(props.date);

const emit = defineEmits<{
  (e: "update:model-value", v: DateTime | undefined): void;
  (e: "update:iso", v: string | undefined): void;
}>();

const modelValue = computed(() => {
  if ((model.value ?? props.date) === undefined) {
    return undefined;
  }
  if (props.type === "date") {
    return (model.value ?? props.date)!
      .setLocale($locale.value)
      .toLocaleString(DateTime.DATE_SHORT);
  } else if (props.type === "time") {
    return (model.value ?? props.date)!
      .setLocale($locale.value)
      .toLocaleString(DateTime.TIME_SIMPLE);
  } else {
    return (model.value ?? props.date)!
      .setLocale($locale.value)
      .toLocaleString(DateTime.DATE_SHORT);
  }
});

const update = (date: string | DateTime | undefined) => {
  if (date === undefined) {
    return;
  }
  model.value = typeof date === "string" ? DateTime.fromISO(date) : date;
  if (model.value !== undefined) {
    emit("update:model-value", model.value);
    emit("update:iso", model.value.toISODate()!);
  } else {
    emit("update:model-value", undefined);
    emit("update:iso", undefined);
  }
};
</script>
