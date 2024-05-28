<template>
  <div>
    <v-tooltip
      v-if="!!tooltip"
      activator="parent"
      :text="tooltip"
      location="end"
    />
    <v-select
      v-model="model"
      :label="label ?? $t(`form.documentType`)"
      variant="outlined"
      :density="undefined"
      :items="items"
      @update:model-value="
        model = $event;
        emit('update:model-value', $event);
      "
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

const props = defineProps<{
  tooltip?: string;
  label?: string;
  items?: DocumentType[];
}>();
const model = defineModel<DocumentType>({ required: true });

const items = (props.items ?? Object.values(DocumentType)).map((d) => ({
  title: DocumentTypeToLocalizationId[d],
  value: d,
}));

const emit = defineEmits<{
  (e: "update:model-value", v: DocumentType): void;
}>();
</script>
