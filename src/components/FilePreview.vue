<template>
  <!-- <div class="file_wrapper"> -->
  <v-progress-circular v-if="loading" indeterminate class="mx-auto" />
  <object
    v-else-if="data"
    type="application/pdf"
    :data="data"
    class="pdf"
    width="100%"
  />
  <!-- </div> -->
</template>
<script setup lang="ts">
import { getDocumentData } from "@/utils/ViewDocument";
import { computedAsync } from "@vueuse/core";

const props = defineProps<{ file: string | undefined; loading?: boolean }>();
const data = computedAsync(async () => {
  if (props.file != undefined) {
    return getDocumentData(props.file);
  }
});
</script>
<style>
.file_wrapper {
  aspect-ratio: 1 / 1.4143;
}

object {
  width: 100%;
  aspect-ratio: 1 / 1.4143;
}
</style>
