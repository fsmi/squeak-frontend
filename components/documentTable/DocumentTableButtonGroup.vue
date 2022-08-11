<template>
  <div style="display: flex">
    <v-btn
      :icon="mdiSquareEditOutline"
      variant="flat"
      color="#ddd"
      rounded="lg"
    />
    <v-btn
      v-if="document.file"
      :icon="mdiEye"
      :href="document.file"
      variant="flat"
      color="#ddd"
      rounded="lg"
      target="_blank"
    />
  </div>
</template>

<script setup lang="ts">
import { mdiCart, mdiSquareEditOutline, mdiEye } from "@mdi/js";
import { Document } from "~/models/Document";

//TODO create index objects for props, which fits the need of this component
const props = defineProps<{ document: Document }>();
</script>
