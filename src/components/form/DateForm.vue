<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-menu
      :close-on-content-click="false"
      @update:model-value="picker = props.type === 'time' ? 'time' : 'date'"
    >
      <template #activator="{ props: _props }">
        <inline-edit
          v-model="modelValue"
          :label="label ?? $t(`examAdministration.examDate.label`)"
          variant="outlined"
          :disabled="disabled"
          :density="density"
          :clearable="clearable"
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
          v-if="picker === 'date'"
          v-bind="props"
          v-model="dateModel"
          show-adjacent-months
          @update:model-value="
            ($event) => {
              if (type !== 'datetime') {
                update($event);
                isActive.value = false;
              } else {
                picker = 'time';
              }
            }
          "
        />
        <v-time-picker
          v-else
          v-bind="props"
          :model-value="timeModel"
          scrollable
          format="24hr"
          @update:model-value="
            ($event) => {
              if ($event) {
                timeModel = DateTime.fromISO($event);
                update($event);
              }
              isActive.value = false;
            }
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
import { computed } from "vue";
import { ref } from "vue";
import { useI18n } from "vue-i18n";

const props = withDefaults(
  defineProps<{
    date?: DateTime;
    type?: "date" | "time" | "datetime";
    label?: string;
    tooltip?: string;
    disabled?: boolean;
    density?: "compact" | "comfortable";
    clearable?: boolean;
    allowUndefined?: boolean;
  }>(),
  {
    date: undefined,
    type: "date",
    pickable: false,
    label: undefined,
    tooltip: undefined,
    density: undefined,
    time: undefined,
  },
);
const dateModel = ref(props.date);
const timeModel = ref(props.date);
const picker = ref<"time" | "date">(props.type === "time" ? "time" : "date");

const emit = defineEmits<{
  (e: "update:model-value", v: DateTime | undefined): void;
  (e: "update:iso", v: string | undefined): void;
}>();

const model = computed(() => {
  if (props.type === "date") {
    return dateModel.value ?? props.date;
  } else if (props.type === "time") {
    return timeModel.value ?? props.date;
  } else {
    return (dateModel.value ?? props.date)?.set({
      hour: timeModel.value?.hour ?? 0,
      minute: timeModel.value?.minute ?? 0,
      second: timeModel.value?.second ?? 0,
    });
  }
});

const { locale } = useI18n();
const modelValue = computed(() => {
  if (model.value === undefined) {
    return undefined;
  }
  if (props.type === "date") {
    return model
      .value!.setLocale(locale.value)
      .toLocaleString(DateTime.DATE_SHORT);
  } else if (props.type === "time") {
    return model
      .value!.setLocale(locale.value)
      .toLocaleString(DateTime.TIME_SIMPLE);
  } else {
    return model
      .value!.setLocale(locale.value)
      .toLocaleString(DateTime.DATETIME_SHORT);
  }
});

const update = (date: string | DateTime | undefined) => {
  if (date === undefined) {
    if (props.clearable) {
      emit("update:model-value", undefined);
      emit("update:iso", undefined);
    }
    return;
  }
  if (model.value !== undefined) {
    emit("update:model-value", model.value);
    emit("update:iso", model.value.toISODate()!);
  } else {
    emit("update:model-value", undefined);
    emit("update:iso", undefined);
  }
};
</script>
