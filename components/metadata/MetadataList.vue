<template>
  <v-card :subtitle="label">
    <v-card-item v-for="(item, index) in items.value" :key="index">
      <metadata-any
        :metadata="item"
        @update="
          {
            data.value[index] = $event;
            emit('update', data);
          }
        "
      />
    </v-card-item>
    <v-card-actions>
      <v-btn @click="() => data.value.push(clone(items.value[0]))"> + </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import clone from "nanoclone";
import { MetadataList } from "~/plugins/metadata";

const props = defineProps({
  items: {
    type: Object as () => MetadataList,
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
