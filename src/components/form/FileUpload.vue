<template>
  <div>
    <v-tooltip v-if="!!tooltip" activator="parent" :text="tooltip" location="end" />
  <v-file-input
    :label="label ?? $t(`examAdministration.fileUpload.label`)"
    variant="outlined"
    prepend-icon=""
    :prepend-inner-icon="mdiPaperclip"
    @update:model-value="emit('upload', $event[0])"
    v-bind="$attrs"
  >
    <template #append-inner v-if="download">
      <v-btn 
        variant="flat"
        @click.stop="download()"
      >
        <v-icon :icon="mdiDownload" />
      </v-btn>
    </template>
  </v-file-input>
  </div>
</template>
<script setup lang="ts">
import { mdiDownload, mdiPaperclip } from '@mdi/js';

defineProps<{
  download?: () => void;
  label?: string;
  tooltip?: string;
}>()

const emit = defineEmits<{
  (e: 'upload', v: File): void
}>();
  
</script>