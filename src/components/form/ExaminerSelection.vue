<template>
  <div>
    <v-tooltip
      activator="parent"
      :text="tooltip"
      location="end"
      :disabled="!tooltip"
    />
    <v-autocomplete
      v-model="model"
      :label="label ?? $t('form.examiners')"
      :items="useExaminers().data"
      item-title="name"
      item-value="id"
      :filter-keys="['raw.name', 'raw.aliases', 'value.name', 'value.aliases']"
      :multiple="!single"
      :chips="!single"
      :closable-chips="!single"
      variant="plain"
      :prepend-inner-icon="model ? mdiPencil : mdiPlus"
      v-bind="$attrs"
      @update:model-value="
        if (Array.isArray($event)) {
          emit('update', $event);
        } else {
          emit('update:single', $event);
        }
      "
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
import { mdiPencil, mdiPlus } from "@mdi/js";
import type { Examiner } from "@/model/generated/graphql";
import { useExaminers } from "@/stores/examiners";
const model = defineModel<Examiner["id"][] | Examiner["id"] | undefined>({
  required: true,
});
defineProps<{
  tooltip?: string;
  label?: string;
  single?: boolean;
}>();
const emit = defineEmits<{
  (e: "update", ids: string[] | undefined): void;
  (e: "update:single", id: string | undefined): void;
}>();
</script>
