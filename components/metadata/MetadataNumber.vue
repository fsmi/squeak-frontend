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
import { MetadataNumber, WithValue } from "~/utils/MetadataOperation";

const props = defineProps({
  metadata: {
    type: Object as () => WithValue<MetadataNumber, true>,
    required: true,
  },
  label: {
    type: Object as () => string,
    default: undefined,
    required: false,
  },
});
let data: Ref<typeof props.metadata> = ref({
  type: props.metadata.type,
  value: props.metadata.value ?? 0,
});
const emit = defineEmits<{
  (event: "update", data: typeof props.metadata): void;
}>();
</script>
