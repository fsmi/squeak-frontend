<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-file-input
      v-model="filesRef"
      :accept="acceptedMimes?.join(', ')"
      :label="label ?? $t(`examAdministration.fileUpload.label`)"
      variant="outlined"
      prepend-icon=""
      :prepend-inner-icon="mdiPaperclip"
      :tooltip="$t('examAdministration.fileUpload.tooltip')"
      v-bind="$attrs"
      @update:model-value="
        (files) => {
          if (Array.isArray(files)) {
            files = files[0];
          }

          if (!acceptedMimes || acceptedMimes.includes(files.type)) {
            emit('update:upload', files);
          } else {
            useToasts().error($t('examAdministration.fileUpload.invalidMime'));
            filesRef = [];
          }
        }
      "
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
