<template>
  <v-btn
      v-if="document.downloadable && document.file"
      :icon="mdiDownload"
      :href="document.file"
      target="_blank"
   />
  <v-btn
      :icon="mdiCart"
  />
  <v-btn
      :icon="mdiSquareEditOutline"
  />
  <v-btn
      v-if="document.file"
      :icon="mdiEye"
      :href="document.file"
      target="_blank"
  />
</template>

<script setup lang="ts">
import {mdiCart, mdiDownload, mdiSquareEditOutline, mdiEye} from "@mdi/js";

//TODO create index objects for props, which fits the need of this component
const props = defineProps<{document: Document}>()
</script>