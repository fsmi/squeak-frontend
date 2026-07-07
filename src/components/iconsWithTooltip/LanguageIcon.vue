<template>
  <v-tooltip v-bind="$attrs">
    <template #activator="{ props }">
      <div v-if="code === false" v-bind="props">
        {{ language.icon }}
      </div>
      <v-chip
        v-else
        :text="language.code"
        size="small"
        density="compact"
        label
      />
    </template>
    <span>{{ language.translation }}</span>
  </v-tooltip>
</template>

<script setup lang="ts">
import { type LanguageData } from "@/utils/Locale";

defineProps<{ language: LanguageData; code?: boolean }>();
</script>
