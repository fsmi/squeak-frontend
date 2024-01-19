<template>
  <v-select
    :label="$t(`form.documentType`)"
    variant="outlined"
    :density="undefined"
    :model-value="model"
    :items="items"
    @update:model-value="emit('update', $event); model = $event"
  >
    <template #selection="{item}">
      {{ $t(item.title) }}
    </template>
    <template #item="{props, item}">
      <v-list-item v-bind="props" :title="$t(item.title)">
      </v-list-item>
    </template>
  </v-select>
</template>
<script setup lang="ts">
import { DocumentType } from '@/model/generated/graphql';
import { DocumentTypeToLocalizationId } from '@/utils/DocumentType';
import { ref } from 'vue';

const items = Object.values(DocumentType).map((d) => ({
  title: DocumentTypeToLocalizationId[d],
  value: d
}));

const props = defineProps<{ type: DocumentType}>();
const model = ref(props.type)

const emit = defineEmits<{
  (e: "update", v: DocumentType): void
}>();
</script>