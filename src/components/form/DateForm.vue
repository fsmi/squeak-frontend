<template>
  <div>
    <v-tooltip v-if="!!tooltip" activator="parent" :text="tooltip" location="end" />
    <v-menu :close-on-content-click="false">
    <template #activator="{props}">
      <inline-edit
        :label="label ?? $t(`examAdministration.examDate`)"
        variant="outlined"
        :density="undefined"
        v-model="modelValue"
        v-bind="$attrs"
        @update:model-value="update"
      >
        <template #append-inner="{}" v-if="pickable">
          <v-btn :icon="mdiCalendar" v-bind="props" variant="flat" />
        </template>
      </inline-edit>
    </template>
    <template #default="{ isActive }" v-if="pickable">
      <v-date-picker show-adjacent-months v-model="model" @update:model-value="update($event); isActive.value = false" />
    </template>
  </v-menu>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import inlineEdit from '@/components/core/inlineEdit.vue';
import { mdiCalendar } from '@mdi/js';
import { DateTime } from "luxon";
import { $locale } from '@/i18n';
import { computed } from 'vue';

const props = withDefaults(defineProps<{ 
  date: DateTime,
  type?: 'date' | 'time' | 'datetime',
  label?: string,
  tooltip?: string,
  pickable?: boolean
}>(), {
  type: 'date',
  pickable: false
});
const model = ref(props.date);
const emit = defineEmits<{
  (e: 'update', v: DateTime): void;
  (e: 'update:iso', v: string): void;
}>();

const modelValue = computed(() => {
  switch(props.type) {
    case 'date': return model.value.setLocale($locale.value).toLocaleString(DateTime.DATE_SHORT);
    case 'time': return model.value.setLocale($locale.value).toLocaleString(DateTime.TIME_SIMPLE);
    case 'datetime': return model.value.setLocale($locale.value).toLocaleString(DateTime.DATE_SHORT);
  }
});

const update = (date: string | DateTime) => {
  model.value = typeof date === 'string' ? DateTime.fromISO(date) : date;
  emit('update', model.value); 
  emit('update:iso', model.value.toISODate()!!);
}
</script>