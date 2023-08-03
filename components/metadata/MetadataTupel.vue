<template>
  <v-row>
    <v-col v-for="(item, index) in items.value" :key="index">
      <metadata-any
        :metadata="item"
        @update="
          {
            data.value[index] = $event;
            emit('update', data);
          }
        "
      />
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import clone from "nanoclone";
import { MetadataTupel } from "~/plugins/metadata";

const props = defineProps({
  items: {
    type: Object as () => MetadataTupel,
    required: true,
  },
  label: {
    type: Object as () => string,
    default: undefined,
    required: false,
  },
});
let data: Ref<Required<typeof props.items>> = ref({
  type: props.items.type,
  value: clone(props.items.value),
});
const emit = defineEmits<{
  (event: "update", data: Required<typeof props.items>): void;
}>();
</script>
