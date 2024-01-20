<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-select
      :label="label ?? $t(`form.semester`)"
      variant="outlined"
      :density="undefined"
      :model-value="model"
      :items="validSemesters(from, to)"
      v-bind="$attrs"
      @update:model-value="
        emit('update', $event);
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
import { ref } from "vue";

const props = defineProps<{
  semester?: Semester;
  from?: Semester;
  to?: Semester;
  label?: string;
  tooltip?: string;
}>();
const model = ref(props.semester);

const emit = defineEmits<{
  (e: "update", v: Semester): void;
}>();
</script>
