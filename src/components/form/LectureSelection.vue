<template>
  <div>
    <v-tooltip
      v-if="tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-autocomplete
      v-model="model"
      :label="label ?? $t('form.lectures')"
      :items="useLectures().data"
      item-title="displayName"
      item-value="id"
      :filter-keys="[
        'raw.name',
        'raw.aliases',
        'value.displayName',
        'value.aliases',
      ]"
      :multiple="!single"
      :chips="!single"
      closable-chips
      variant="plain"
      :prepend-inner-icon="model ? mdiPencil : mdiPlus"
      v-bind="$attrs"
      @update:model-value="
        {
          if (Array.isArray($event)) {
            emit('update', $event);
          } else {
            emit('update:single', $event);
          }
        }
      "
    >
      <template v-if="!single" #chip="{ props: chipProps, item }">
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
import { mdiPencil, mdiPlus } from "@mdi/js";
import { useLectures, type LecturePart } from "@/stores/lectures";

const model = defineModel<LecturePart["id"][] | LecturePart["id"] | undefined>({
  required: true,
});
defineProps<{
  tooltip?: string;
  label?: string;
  single?: boolean;
  chips?: boolean;
}>();
const emit = defineEmits<{
  (e: "update", ids: string[] | undefined): void;
  (e: "update:single", id: string | undefined): void;
}>();
</script>
