<template>
  <inline-edit
    :label="$t(`metadata.label.${label}`)"
    variant="outlined"
    :model-value="data.value"
    @update:model-value="
      data.value = $event;
      emit('update', data);
    "
  />
</template>

<script setup lang="ts">
import InlineEdit from "~/components/core/inlineEdit.vue";
import { MetadataString, WithValue } from "~/utils/MetadataOperation";

const props = defineProps({
  metadata: {
    type: Object as () => WithValue<MetadataString, true>,
    required: true,
  },
  label: {
    type: String,
    default: undefined,
    required: false,
  },
});
const data: Ref<typeof props.metadata> = ref({
  type: props.metadata.type,
  value: props.metadata.value ?? "",
});
const emit = defineEmits<{
  (event: "update", data: typeof props.metadata): void;
}>();
</script>
