<template>
  <v-card :subtitle="label">
    <v-card-item v-for="(item, index) in data.value" :key="index">
      <v-row>
        <v-col>
          <metadata-any
            :metadata="item"
            @update="
              {
                data.value[index] = $event;
                emitUpdate();
              }
            "
          />
        </v-col>
        <v-col :sm="1">
          {{ index }}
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
    <v-card-actions>
      <v-btn
        block
        @click="
          () => {
            let cloned = clone(items.value[0]);
            if (cloned.type === 'List' || cloned.type === 'Tuple') {
              data.value.push({
                type: cloned.type,
                value: cloned.value.map((v) => removeValue(v)),
              });
            } else {
              data.value.push({ type: cloned.type });
            }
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
import { MetadataList } from "~/utils/MetadataOperation";

const props = defineProps({
  items: {
    type: Object as () => MetadataList<true, true>,
    required: true,
  },
  label: {
    type: Object as () => string,
    default: undefined,
    required: false,
  },
});
let data: ComputedRef<MetadataList<true, true>> = computed(() => {
  return {
    type: props.items.type,
    value: clone(props.items.value),
  };
});

const emitUpdate = () => {
  emit("update", data.value);
};

const emit = defineEmits<{
  (event: "update", data: MetadataList<true, true>): void;
}>();
</script>
