<template>
  <EmptyLayout>
    {{ prefix }}
    <Preferences v-if="prefix === undefined" />
    <Preferences v-else :prefix="prefix!" />
  </EmptyLayout>
</template>

<script setup lang="ts">
import Preferences from "@/components/preference/Preferences.vue";
import EmptyLayout from "@/layouts/EmptyLayout.vue";
import { usePreferences } from "@/stores/preferences";
import { computed } from "vue";
import { useRoute } from "vue-router";

const keys = (useRoute().params as { keys: string[] | string }).keys;
const prefix = computed(() => {
  if (keys === "" || keys === undefined) {
    return undefined;
  } else if (Array.isArray(keys)) {
    const joined = keys.join(".");
    if (usePreferences().isPrefix(joined)) {
      return joined;
    }
  } else if (usePreferences().isPrefix(keys)) {
    return keys;
  }
  return undefined;
});
</script>
