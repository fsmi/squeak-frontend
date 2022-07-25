<template>
  <div style="display: flex">
    <v-btn
      v-if="document.downloadable && document.file"
      :icon="mdiDownload"
      :href="document.file"
      target="_blank"
    />
    <v-btn
      :icon="mdiCart"
      @click="addDocToCart()"
      :disabled="docSelection.includes(document.id)"
    />
    <v-btn :icon="mdiSquareEditOutline" />
    <v-btn
      v-if="document.file"
      :icon="mdiEye"
      :href="document.file"
      target="_blank"
    />
  </div>
</template>

<script setup lang="ts">
import { mdiCart, mdiDownload, mdiSquareEditOutline, mdiEye } from "@mdi/js";
import { useDocumentSelection } from "~/services/globalStateService";
import { Document } from "~/models/Document";

//TODO create index objects for props, which fits the need of this component
const props = defineProps<{ document: Document }>();

const docSelection = useDocumentSelection();
function addDocToCart() {
  if (!docSelection.value.includes(props.document.id)) {
    docSelection.value.push(props.document.id);
  }
}
</script>
