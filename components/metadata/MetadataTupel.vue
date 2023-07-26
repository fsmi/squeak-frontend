<template>
  <v-row>
    <v-col v-for="(item, index) in items.value" :key="index">
      <metadata-any 
        :metadata="item" 
        />
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import { MetadataTupel } from "~/plugins/metadata";

const props = defineProps({
  items: {
    type: Object as () => MetadataTupel,
    required: true,
  },
});
</script>
