<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-file-upload
      v-model="filesRef"
      :accept="acceptedMimes?.join(', ')"
      :label="label ?? $t(`examAdministration.fileUpload.label`)"
      :tooltip="$t('examAdministration.fileUpload.tooltip')"
      density="compact"
      variant="compact"
      :title="$t('uploadPage.fileUploadArea.label')"
      :icon="mdiCloudUpload"
      clearable
      v-bind="$attrs"
      @update:model-value="
        (files) => {
          if (!acceptedMimes || acceptedMimes.includes(files[0].type)) {
            emit('update:upload', files[0]);
          } else {
            useToasts().error($t('examAdministration.fileUpload.invalidMime'));
            filesRef = [];
          }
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
import { useToasts } from "@/stores/toasts";
import { ref } from "vue";

const filesRef = ref<File[]>([]);

defineProps<{
  download?: () => void;
  label?: string;
  tooltip?: string;
  acceptedMimes?: Array<string>;
}>();

const emit = defineEmits<{
  (e: "update:upload", v: File): void;
}>();
</script>
