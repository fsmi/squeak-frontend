<template>
  <v-expansion-panel>
    <v-expansion-panel-title
      ><v-list-item class="rounded-lg mb-1">
        <v-list-item-title>
          <DocumentTypeIcon :document-type="upload.document.type" />
          <UploadStateIcon :upload-state="upload.state" />
          {{ upload.tag }}
          <v-chip density="compact">
            {{ toCustomLocaleDateString(new Date(upload.created)) }}
          </v-chip>
        </v-list-item-title>
        <v-list-item-subtitle class="text-wrap">
          {{ getCombinedNameString(upload.document.lectures) }},
          {{ getCombinedNameString(upload.document.examiners) }}
        </v-list-item-subtitle>
      </v-list-item>
      <template #actions="{ expanded }">
        <v-btn
          v-if="upload.document.file"
          :icon="mdiEye"
          variant="flat"
          rounded="pill"
          @click="useViewDocument(upload.document.file)"
        />
        <v-btn
          class="animate"
          :icon="mdiChevronDown"
          :class="expanded ? 'rotate' : ''"
          variant="text"
        />
      </template>
    </v-expansion-panel-title>
    <v-expansion-panel-text><slot /></v-expansion-panel-text>
  </v-expansion-panel>
</template>

<script setup lang="ts">
import { mdiChevronDown, mdiEye } from "@mdi/js";
import DocumentTypeIcon from "@/components/iconsWithTooltip/DocumentTypeIcon.vue";
import UploadStateIcon from "@/components/iconsWithTooltip/UploadStateIcon.vue";
import type { DocumentUpload } from "@/model/generated/graphql";
import { getCombinedNameString } from "@/utils/DataParsingService";
import type { DeepPick } from "@/utils/DeepPick";
import { toCustomLocaleDateString } from "@/utils/Locale";
import { useViewDocument } from "@/utils/ViewDocument"; 


defineProps({
  upload: {
    type: Object as () => DeepPick<
      DocumentUpload,
      | "depositAvailable"
      | "tag"
      | "state"
      | "created"
      | "id"
      | "document.examiners.displayName"
      | "document.lectures.displayName"
      | "document.type"
      | "document.file"
      | "document.downloadable"
    >,
    required: true,
  },
  index: { type: Number, required: true },
});
</script>
