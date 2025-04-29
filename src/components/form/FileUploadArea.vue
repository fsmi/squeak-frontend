<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-file-upload
      :label="label ?? $t(`examAdministration.fileUpload.label`)"
      :tooltip="$t('examAdministration.fileUpload.tooltip')"
      density="compact"
      variant="compact"
      :title="$t('uploadPage.fileUploadArea.label')"
      :icon="mdiCloudUpload"
      clearable
      v-bind="$attrs"
      @update:model-value="
        console.log('uploaded', $event);
        if (Array.isArray($event)) {
          emit('update:upload', $event[0]);
        } else {
          emit('update:upload', $event);
        }
      "
    >
      <template #item="{ props: itemProps }">
        <v-file-upload-item v-bind="itemProps" :file-icon="mdiPaperclip" />
      </template>
    </v-file-upload>
  </div>
</template>
<script setup lang="ts">
import { mdiCloudUpload, mdiPaperclip } from "@mdi/js";

defineProps<{
  download?: () => void;
  label?: string;
  tooltip?: string;
}>();

const emit = defineEmits<{
  (e: "update:upload", v: File): void;
}>();
</script>
