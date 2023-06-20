<template>
  <v-tooltip v-bind="$attrs">
    <template #activator="{ props }">
      <v-icon :icon="DocumentTypeToIcon[documentType]" v-bind="props" />
    </template>
    <span>{{ $t(DocumentTypeToLocalizationId[documentType]) }}</span>
  </v-tooltip>
</template>

<script setup lang="ts">
import { DocumentType } from "~/model/generated/graphql";
defineProps<{ documentType: DocumentType }>();
</script>
