<template>
  <v-container>
    <v-row>
      <v-col :md="4">
        <v-select
          :items="Object.entries(ValidFilterOperation)"
          :item-title="(item) => item[1]"
          :model-value="model.operation"
          density="compact"
          @update:model-value="
            (item) => (model.operation = clone(item))
          "
        />
      </v-col>
      <v-col :md="4">
        <v-select
          :items="metadatas"
          :item-title="(item) => item.key"
          :model-value="model.metadata"
          return-object
          density="compact"
          @update:model-value="
            (item) => (model.metadata = clone(item))
          "
        />
      </v-col>
      <v-col
        :md="
          model.metadata?.type === 'List' || model.metadata?.type === 'Tupel'
            ? 12
            : 4
        "
      >
        <MetadataAny 
          v-if="!!model.metadata" :metadata="model.metadata" 
        />
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { Metadata } from "~/plugins/metadata";
import {
  MetadataFilterOperation,
  ValidFilterOperation,
} from "./FilterMetadata.vue";
import clone from "nanoclone";

const props = defineProps({
  metadatas: {
    type: Object as () => Metadata[],
    required: true,
  },
  model: {
    type: Object as () => MetadataFilterOperation,
    required: true,
  },
});
</script>
