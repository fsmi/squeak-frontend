<template>
  <v-row>
    <v-col v-for="(item, index) in items.value" :key="index">
      <slot
        :props="props"
        :item="item"
        :emit="
          ($event: typeof item) => {
            data.value[index] = $event as InnerMetadata<true>;
            emit('update:metadata', data);
          }
        "
        :index="index"
      >
        <metadata-any
          :label="labels ? labels[index] : undefined"
          :metadata="item"
          v-bind="$attrs"
          @update:metadata="
            {
              data.value[index] = $event as InnerMetadata<true>;
              emit('update:metadata', data);
            }
          "
        />
      </slot>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import clone from "nanoclone";
import type { InnerMetadata, MetadataTuple } from "@/utils/MetadataOperation";
import type { Ref } from "vue";
import { ref } from "vue";
import MetadataAny from "./MetadataAny.vue";

const props = defineProps<{
  items: MetadataTuple<true>;
  label?: string;
  labels?: string[];
}>();
const data: Ref<typeof props.items> = ref({
  type: props.items.type,
  value: clone(props.items.value),
});
const emit = defineEmits<{
  (event: "update:metadata", data: typeof props.items): void;
}>();
</script>
