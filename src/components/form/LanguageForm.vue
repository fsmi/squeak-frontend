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
      :hide-details="hideDetails"
      :label="label ?? $t(`form.language`)"
      variant="outlined"
      :density="undefined"
      :items="
        Object.entries(Language).map(([lang, { icon, translation }]) => ({
          lang,
          icon,
          translation,
        }))
      "
      v-bind="$attrs"
      @update:model-value="emit('update:model-value', $event)"
    >
      <template #item="{ item, props: _props }">
        <v-list-item
          v-bind="_props"
          :title="`${item.raw.icon} ${item.raw.translation}`"
        />
      </template>
      <template #selection="{ item }">
        <template v-if="item.raw.icon !== undefined">
          {{ `${item.raw.icon} ${item.raw.translation}` }}
        </template>
      </template>
    </v-select>
  </div>
</template>
<script setup lang="ts">
import { Language } from "@/utils/Locale";

defineProps<{
  label?: string;
  tooltip?: string;
  hideDetails?: boolean | "auto";
}>();
const model = defineModel<string>("language", { required: true });

const emit = defineEmits<{
  (e: "update:model-value", v: string): void;
}>();
</script>
