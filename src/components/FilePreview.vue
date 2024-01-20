<template>
  <object type="application/pdf" :data="data" class="pdf" width="100%" />
</template>
<script setup lang="ts">
import { getDocumentData } from "@/utils/ViewDocument";

  const props = defineProps<{ file: string }>();
  const data = await getDocumentData(props.file)
</script>