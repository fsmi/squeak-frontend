<template>
  <tbody>
    <tr>
      <td>
        {{ index }}
        <v-icon
          :icon="upload.depositAvailable ? mdiCurrencyEur : mdiCurrencyEurOff"
        />
        <v-icon :icon="DocumentTypeToIcon[upload.document.type]" />
        <v-btn @click="isExpanded = !isExpanded">Ausklappen</v-btn>
      </td>
      <td>{{ upload.tag }}</td>
      <td>{{ upload.state }}</td>
      <td>
        {{ getCombinedNameString(upload.document.lectures) }}
      </td>
      <td>
        {{ getCombinedNameString(upload.document.examiners) }}
      </td>
      <td>{{ upload.created }}</td>
    </tr>
    <tr v-if="isExpanded">
      <td colspan="100%">
        <ProtocolDetail :upload-id="upload.id" />
      </td>
    </tr>
  </tbody>
</template>

<script setup lang="ts">
import ProtocolDetail from "~/components/protocolsAdministration/UploadDetail.vue";
import { ref } from "vue";
import { mdiCurrencyEurOff, mdiCurrencyEur } from "@mdi/js";
import { DocumentTypeToIcon } from "~/models/DocumentType";
import { getCombinedNameString } from "~/util/DataParsingService";

defineProps({
  upload: { type: Object, required: true },
  index: { type: Number, required: true },
});
const isExpanded = ref<boolean>(false);
</script>
