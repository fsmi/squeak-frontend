<template>
  <div style="display: flex">
    <v-btn :icon="mdiSquareEditOutline" variant="flat" rounded="pill" />
    <v-btn
      v-if="document.file"
      :icon="mdiEye"
      :href="document.file"
      variant="flat"
      rounded="pill"
      target="_blank"
    />
  </div>
</template>

<script setup lang="ts">
import { mdiSquareEditOutline, mdiEye } from "@mdi/js";
import { Document } from "~/model/generated/graphql";

// TODO create index objects for props, which fits the need of this component
defineProps<{ document: Document }>();
</script>
