<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-select
      v-model="model"
      :label="label ?? $t(`form.semester`)"
      variant="outlined"
      :density="undefined"
      :items="validSemesters(from, to)"
      v-bind="$attrs"
      @update:model-value="
        emit('update:model-value', $event);
        model = $event;
      "
    >
      <template #item="{ item, props: _props }">
        <v-list-item
          v-bind="_props"
          :title="`${item.raw.substring(0, 2)} ${item.raw.substring(2)}`"
        />
      </template>
    </v-select>
  </div>
</template>
<script setup lang="ts">
import { validSemesters, type Semester } from "@/utils/Semester";

const model = defineModel<Semester>({ required: true });

defineProps<{
  from?: Semester;
  to?: Semester;
  label?: string;
  tooltip?: string;
}>();

const emit = defineEmits<{
  (e: "update:model-value", v: Semester): void;
}>();
</script>
