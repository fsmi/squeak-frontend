<template>
  <tbody>
    <tr @click="isExpanded = !isExpanded">
      <td>
        {{ index }}
        <v-icon
          :icon="upload.depositAvailable ? mdiCurrencyEur : mdiCurrencyEurOff"
        />
        <v-icon :icon="DocumentTypeToIcon[upload.document.type]" />
      </td>
      <td>{{ upload.tag }}</td>
      <td>{{ upload.state }}</td>
      <td>
        {{ getCombinedNameString(upload.document.lectures) }}
      </td>
      <td>
        {{ getCombinedNameString(upload.document.examiners) }}
      </td>
      <td>{{ toCustomLocaleDateTimeString(new Date(upload.created)) }}</td>
      <td>
        <v-icon
          class="dropdownArrow"
          :icon="mdiChevronUp"
          :class="isExpanded ? 'rotate' : ''"
        />
      </td>
    </tr>
    <tr v-if="isExpanded">
      <td colspan="100%">
        <ProtocolDetail :upload-id="upload.id" />
      </td>
    </tr>
  </tbody>
</template>

<script setup lang="ts">
import { mdiChevronUp, mdiCurrencyEur, mdiCurrencyEurOff } from "@mdi/js";
import { ref } from "vue";
import ProtocolDetail from "~/components/protocolsAdministration/UploadDetail.vue";
import { DocumentUpload } from "~/model/generated/graphql";
import { getCombinedNameString } from "~/utils/DataParsingService";
import { DeepPick } from "~/utils/DeepPick";
import { DocumentTypeToIcon } from "~/utils/DocumentType";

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
    >,
    required: true,
  },
  index: { type: Number, required: true },
});
const isExpanded = ref<boolean>(false);
</script>

<style>
.dropdownArrow {
  transform: rotate(180deg);
  transition: all var(--animation-time);
}

.rotate {
  transform: rotate(0deg);
}
</style>
