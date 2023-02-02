<template>
  <tbody>
    <tr>
      <td>
        {{ index }}
        <v-icon
          :icon="upload.depositAvailable ? mdiCurrencyEur : mdiCurrencyEurOff"
        />
        <v-icon :icon="DocumentTypeToIcon[upload.document.type]" />
        <v-btn @click="isExpanded = !isExpanded">{{
          $t("protocolAdministration.protocolTable.expandLabel")
        }}</v-btn>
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
import { mdiCurrencyEur, mdiCurrencyEurOff } from "@mdi/js";
import { ref } from "vue";
import ProtocolDetail from "~/components/protocolsAdministration/UploadDetail.vue";
import { Document, DocumentUpload, Lecture } from "~/model/generated/graphql";
import { getCombinedNameString } from "~/utils/DataParsingService";
import { DocumentTypeToIcon } from "~/utils/DocumentType";

defineProps({
  upload: {
    type: Object as () => Pick<
      DocumentUpload,
      "depositAvailable" | "tag" | "state" | "created" | "id"
    > & {
      document: Pick<Document, "type"> & {
        lectures: Pick<Lecture, "displayName">[];
      } & { examiners: Pick<Lecture, "displayName">[] };
    },
    required: true,
  },
  index: { type: Number, required: true },
});
const isExpanded = ref<boolean>(false);
</script>
