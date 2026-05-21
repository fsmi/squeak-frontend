<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-select
      :label="label ?? $t(`examAdministration.documentRating.label`)"
      variant="outlined"
      :density="undefined"
      :model-value="model"
      :items="items"
      v-bind="$attrs"
      @update:model-value="
        emit('update:model-value', $event);
        model = $event;
      "
    >
      <template #selection="{ item }">
        {{ $t(item.raw.title) }}
      </template>
      <template #item="{ props: _props, item }">
        <v-list-item v-bind="_props" :title="$t(item.raw.title)"> </v-list-item>
      </template>
    </v-select>
  </div>
</template>
<script setup lang="ts">
import { Rating } from "@/model/generated/graphql";
import { RatingToLocalizationId } from "@/utils/Rating";
import { ref } from "vue";

const props = defineProps<{
  rating: Rating;
  items?: Rating[];
  tooltip?: string;
  label?: string;
}>();
const items = (props.items ?? Object.values(Rating)).map((d) => ({
  title: RatingToLocalizationId[d],
  value: d,
}));
const model = ref(props.rating);

const emit = defineEmits<{
  (e: "update:model-value", v: Rating): void;
}>();
</script>
