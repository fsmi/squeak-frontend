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
      :label="label ?? $t(`form.solution`)"
      variant="outlined"
      :density="undefined"
      :items="items"
      :multiple="false"
      v-bind="$attrs"
      @update:model-value="emit('update:model-value', $event)"
    >
      <template #selection="{ item }">
        {{ $t(item.title) }}
      </template>
      <template #item="{ props: _props, item }">
        <v-list-item v-bind="_props" :title="$t(item.title)"> </v-list-item>
      </template>
    </v-select>
  </div>
</template>
<script setup lang="ts">
import { SolutionType } from "@/model/generated/graphql";
import { SolutionTypeToLocalizationId } from "@/utils/SolutionType";
import { ref } from "vue";

const props = defineProps<{
  solution?: SolutionType;
  tooltip?: string;
  label?: string;
  items?: SolutionType[];
}>();
const model = ref(props.solution);
const items = (props.items ?? Object.values(SolutionType)).map((d) => ({
  title: SolutionTypeToLocalizationId[d],
  value: d,
}));

const emit = defineEmits<{
  (e: "update:model-value", v: SolutionType): void;
}>();
</script>
