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
      :label="label ?? $t('form.examiners')"
      :items="examiners"
      item-title="name"
      item-value="id"
      :filter-keys="['raw.name', 'raw.aliases', 'value.name', 'value.aliases']"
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
          :color="getColorForTag({ type: SearchOptionType.Examiner })"
          style="min-width: max-content"
        >
          <v-icon :icon="getIconForTag({ type: SearchOptionType.Examiner })" />
          {{ item.raw.name }}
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
import type { Examiner } from "@/model/generated/graphql";
defineProps<{
  ids: Ref<string[] | undefined>;
  examiners: Examiner[];
  tooltip?: string;
  label?: string;
}>();
const emit = defineEmits<{
  (e: "update:ids", ids: string[] | undefined): void;
}>();
</script>
