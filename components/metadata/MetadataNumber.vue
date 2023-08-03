<template>
  <inline-edit
    :label="label"
    variant="outlined"
    :model-value="data.value"
    type="number"
    @update:model-value="
      data.value = $event;
      emit('update', data);
    "
  />
</template>

<script setup lang="ts">
import inlineEdit from "~/components/core/inlineEdit.vue";
import { MetadataNumber } from "~/plugins/metadata";
const props = defineProps({
  metadata: {
    type: Object as () => MetadataNumber,
    required: true,
  },
  label: {
    type: Object as () => string,
    default: undefined,
    required: false,
  },
});
let data: Ref<Required<typeof props.metadata>> = ref({
  type: props.metadata.type,
  value: 0,
});
const emit = defineEmits<{
  (event: "update", data: Required<typeof props.metadata>): void;
}>();
</script>
