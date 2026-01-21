<template>
  <v-tooltip v-bind="$attrs">
    <template #activator="{ props }">
      <div v-bind="props">{{ language.icon }}</div>
    </template>
    <span>{{ language.translation }}</span>
  </v-tooltip>
</template>

<script setup lang="ts">
import type { LanguageData } from "@/utils/Locale";

defineProps<{ language: LanguageData }>();
</script>
