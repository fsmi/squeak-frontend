<template>
  <v-row>
    <v-col v-for="(item, index) in items.value" :key="index">
      <metadata-any
        :metadata="item"
        @update="
          {
            data.value[index] = $event as InnerMetadata<true>;
            emit('update', data);
          }
        "
      />
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import clone from "nanoclone";
import { InnerMetadata, MetadataTuple } from "~/utils/MetadataOperation";

const props = defineProps({
  items: {
    type: Object as () => MetadataTuple<true>,
    required: true,
  },
  label: {
    type: String,
    default: undefined,
    required: false,
  },
});
const data: Ref<typeof props.items> = ref({
  type: props.items.type,
  value: clone(props.items.value),
});
const emit = defineEmits<{
  (event: "update", data: typeof props.items): void;
}>();
</script>
