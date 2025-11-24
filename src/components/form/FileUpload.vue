<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-file-input
      :label="label ?? $t(`examAdministration.fileUpload.label`)"
      variant="outlined"
      prepend-icon=""
      :prepend-inner-icon="mdiPaperclip"
      :tooltip="$t('examAdministration.fileUpload.tooltip')"
      v-bind="$attrs"
      @update:model-value="
      (files) => {
        if (Array.isArray(files)) {
          emit('update:upload', files[0]);
        } else {
          emit('update:upload', files);
        }
      }"
    >
      <template v-if="download" #append-inner>
        <v-btn variant="flat" @click.stop="download()">
          <v-icon :icon="mdiDownload" />
        </v-btn>
      </template>
    </v-file-input>
  </div>
</template>
<script setup lang="ts">
import { mdiDownload, mdiPaperclip } from "@mdi/js";

defineProps<{
  download?: () => void;
  label?: string;
  tooltip?: string;
}>();

const emit = defineEmits<{
  (e: "update:upload", v: File): void;
}>();
</script>
