<template>
  <metadata-list v-if="metadata.type === 'List'" :items="metadata" />
  <metadata-tupel v-else-if="metadata.type === 'Tupel'" :items="metadata" />
  <metadata-primitive v-else :metadata="metadata" />
</template>

<script setup lang="ts">
import { Metadata } from "~/plugins/metadata";

const props = defineProps({
  metadata: {
    type: Object as () => Metadata,
    required: true,
  },
});
</script>
