<template>
  <v-card :subtitle="items.key">
    <v-card-item v-for="(item, index) in items.value" :key="index">
      <metadata-any 
        :metadata="item"
        />
    </v-card-item>
    <v-card-actions>
      <v-btn @click="() => items.value.push(clone(items.value[0]))">
        +
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import clone from "nanoclone"
import metadata, { MetadataList } from "~/plugins/metadata";

const props = defineProps({
  items: {
    type: Object as () => MetadataList,
    required: true,
  },
});
</script>
