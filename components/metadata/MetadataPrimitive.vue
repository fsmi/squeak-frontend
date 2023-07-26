<template>
  <inline-edit
    v-if="metadata.type === 'String'"
    :label="metadata.key"
    variant="outlined"
    :model-value="metadata.value"
  />
  <inline-edit
    v-if="metadata.type === 'Int'"
    :label="metadata.key"
    variant="outlined"
    :model-value="metadata.value"
    type="number"
  />
  <inline-edit
    v-if="metadata.type === 'Float'"
    :label="metadata.key"
    variant="outlined"
    :model-value="metadata.value"
    type="number"
  />
  <v-switch
    v-else-if="metadata.type === 'Boolean'"
    :label="metadata.key"
    variant="outlined"
    :model-value="metadata.value"
  />
</template>

<script setup lang="ts">
import inlineEdit from "~/components/core/inlineEdit.vue";
import { PrimitiveMetadata } from "~/plugins/metadata";
const props = defineProps({
  metadata: {
    type: Object as () => PrimitiveMetadata,
    required: true,
  },
});

</script>
