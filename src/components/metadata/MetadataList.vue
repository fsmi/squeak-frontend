<template>
  <v-card
    class="ma-0 pa-0"
    elevation="0"
    :title="$t(`metadata.${props.label}.label`)"
  >
    <v-card-item
      v-for="(item, index) in data.value"
      :key="index"
      class="ma-0 pa-0"
    >
      <v-row>
        <v-col>
          <slot
            :props="props"
            :item="item"
            :emit="
              ($event: typeof item) => {
                data.value[index] = $event as InnerMetadata<true>;
                emitUpdate();
              }
            "
            :index="index"
          >
            <metadata-any
              :labels="labels"
              :metadata="item"
              v-bind="$attrs"
              @update:metadata="
                {
                  data.value[index] = $event as InnerMetadata<true>;
                  emitUpdate();
                }
              "
            />
          </slot>
        </v-col>
        <v-col v-if="!!multiple" :sm="1">
          <v-btn
            :disabled="data.value.length <= 1"
            :icon="mdiDelete"
            variant="text"
            @click="
              data.value = data.value.filter((_, i) => i !== index);
              emitUpdate();
            "
          />
        </v-col>
      </v-row>
    </v-card-item>
    <v-card-actions v-if="!!multiple">
      <v-btn
        block
        @click="
          () => {
            let cloned = clone(items.value[0]);
            if (cloned.type === 'List' || cloned.type === 'Tuple') {
              cloned.value = cloned.value.map(removeValue);
            }
            data.value.push(cloned);
            emitUpdate();
          }
        "
      >
        <v-icon :icon="mdiPlus" />
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import { mdiDelete, mdiPlus } from "@mdi/js";
import clone from "nanoclone";
import {
  removeValue,
  type InnerMetadata,
  type MetadataList,
} from "@/utils/MetadataOperation";
import type { ComputedRef } from "vue";
import { computed } from "vue";
import MetadataAny from "./MetadataAny.vue";

const props = defineProps<{
  items: MetadataList<true, true>;
  label?: string;
  labels?: string[];
  multiple?: boolean;
  title?: string | boolean;
}>();
const data: ComputedRef<MetadataList<true, true>> = computed(() => {
  return {
    type: props.items.type,
    value: clone(props.items.value),
  };
});

const emitUpdate = () => {
  emit("update:metadata", data.value);
};

const emit = defineEmits<{
  (event: "update:metadata", data: MetadataList<true, true>): void;
}>();
</script>
