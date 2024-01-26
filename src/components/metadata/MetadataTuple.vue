<template>
  <v-row>
    <v-col v-for="(item, index) in model.value" :key="index">
      <slot
        :props="props"
        :item="item"
        :emit="
          ($event: typeof item) => {
            model.value[index] = $event as InnerMetadata<true>;
            emit('update:metadata', model);
          }
        "
        :index="index"
      >
        <metadata-any
          v-model="model.value[index]"
          :label="labels ? labels[index] : undefined"
          :metadata="item"
          v-bind="$attrs"
          @update:metadata="
            {
              model.value[index] = $event as InnerMetadata<true>;
              emit('update:metadata', model);
            }
          "
        />
      </slot>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import type { InnerMetadata, MetadataTuple } from "@/utils/MetadataOperation";
import MetadataAny from "./MetadataAny.vue";

const model = defineModel<MetadataTuple<true>>({ required: true });
const props = defineProps<{
  label?: string;
  labels?: string[];
}>();
const emit = defineEmits<{
  (event: "update:metadata", data: typeof model.value): void;
}>();
</script>
