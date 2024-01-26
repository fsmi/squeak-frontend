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
      :label="label ?? $t('form.faculties')"
      :items="useFaculties().data"
      item-title="displayName"
      item-value="id"
      :filter-keys="['raw.displayName', 'value.displayName']"
      placeholder="displayName"
      closable-chips
      variant="plain"
      :prepend-inner-icon="model ? mdiPencil : mdiPlus"
      v-bind="$attrs"
      @update:model-value="
        emit('update', $event);
        model = $event;
      "
    />
  </div>
</template>
<script setup lang="ts">
import { mdiPencil, mdiPlus } from "@mdi/js";
import type { Faculty } from "@/model/generated/graphql";
import { useFaculties } from "@/stores/faculties";

const model = defineModel<Faculty["id"]>();
defineProps<{
  tooltip?: string;
  label?: string;
  single?: boolean;
  chips?: boolean;
}>();
const emit = defineEmits<{
  (e: "update", ids: string | undefined): void;
}>();
</script>
