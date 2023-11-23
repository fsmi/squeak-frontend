<template>
  <v-switch
    :label="$t(`metadata.label.${label}`)"
    variant="outlined"
    :model-value="data.value"
    @update:model-value="
      data.value = !!$event;
      emit('update', data);
    "
  />
</template>

<script setup lang="ts">
import { MetadataBool, WithValue } from "~/utils/MetadataOperation";
const props = defineProps({
  metadata: {
    type: Object as () => WithValue<MetadataBool, true>,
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
  value: props.metadata.value ?? true,
});
const emit = defineEmits<{
  (event: "update", data: typeof props.metadata): void;
}>();
</script>
