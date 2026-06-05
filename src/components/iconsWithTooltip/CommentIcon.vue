<template>
  <v-tooltip v-bind="$attrs">
    <template #activator="{ props: _props }">
      <v-chip
        :prepend-icon="icon"
        v-bind="{ ...$attrs, ..._props }"
        size="small"
        density="comfortable"
      >
        {{ abbreviate(comment) }}
      </v-chip>
    </template>
    <span>{{ comment }}</span>
  </v-tooltip>
</template>

<script setup lang="ts">
import { abbreviate } from "@/utils/Abbreviation";
import { mdiCommentOutline } from "@mdi/js";

const { comment, icon = mdiCommentOutline } = defineProps<{
  comment: string;
  icon?: string;
}>();
</script>
