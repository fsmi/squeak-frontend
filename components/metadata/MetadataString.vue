<template>
  <inline-edit
    :label="label"
    variant="outlined"
    :model-value="data.value"
    @update:model-value="
      data.value = $event;
      emit('update', data);
    "
  />
</template>

<script setup lang="ts">
import inlineEdit from "~/components/core/inlineEdit.vue";
import { MetadataString } from "~/plugins/metadata";
const props = defineProps({
  metadata: {
    type: Object as () => MetadataString,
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
  value: "",
});
const emit = defineEmits<{
  (event: "update", data: Required<typeof props.metadata>): void;
}>();
</script>
