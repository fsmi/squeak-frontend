<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-autocomplete
      :model-value="ids.value"
      :label="label ?? $t('form.lectures')"
      :items="lectures"
      item-title="displayName"
      item-value="id"
      :filter-keys="[
        'raw.name',
        'raw.aliases',
        'value.displayName',
        'value.aliases',
      ]"
      multiple
      chips
      closable-chips
      variant="plain"
      :prepend-inner-icon="ids.value ? mdiPencil : mdiPlus"
      @update:model-value="emit('update:ids', $event)"
    >
      <template #chip="{ props: chipProps, item }">
        <v-chip
          v-bind="chipProps"
          :color="getColorForTag({ type: SearchOptionType.Lecture })"
          style="min-width: max-content"
        >
          <v-icon :icon="getIconForTag({ type: SearchOptionType.Lecture })" />
          {{ item.raw.displayName }}
        </v-chip>
      </template>
    </v-autocomplete>
  </div>
</template>
<script setup lang="ts">
import {
  getColorForTag,
  getIconForTag,
  SearchOptionType,
} from "@/services/tagService";
import type { Ref } from "vue";
import { mdiPencil, mdiPlus } from "@mdi/js";
import { type LecturePart } from "@/stores/lectures";
defineProps<{
  ids: Ref<string[] | undefined>;
  lectures: LecturePart[];
  tooltip?: string;
  label?: string;
}>();
const emit = defineEmits<{
  (e: "update:ids", ids: string[] | undefined): void;
}>();
</script>
