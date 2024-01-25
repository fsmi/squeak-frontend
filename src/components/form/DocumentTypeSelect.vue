<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-select
      :label="label ?? $t(`form.documentType`)"
      variant="outlined"
      :density="undefined"
      :model-value="type"
      :items="items"
      @update:model-value="emit('update', $event)"
    >
      <template #selection="{ item }">
        {{ $t(item.title) }}
      </template>
      <template #item="{ props: _props, item }">
        <v-list-item v-bind="_props" :title="$t(item.title)"> </v-list-item>
      </template>
    </v-select>
  </div>
</template>
<script setup lang="ts">
import { DocumentType } from "@/model/generated/graphql";
import { DocumentTypeToLocalizationId } from "@/utils/DocumentType";

const items = Object.values(DocumentType).map((d) => ({
  title: DocumentTypeToLocalizationId[d],
  value: d,
}));

defineProps<{
  type: DocumentType;
  tooltip?: string;
  label?: string;
}>();

const emit = defineEmits<{
  (e: "update", v: DocumentType): void;
}>();
</script>
