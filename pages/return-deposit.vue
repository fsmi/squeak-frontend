<template>
  <v-container fluid>
    <v-sheet class="pa-1 ma-1">
      <UploadTable />
    </v-sheet>
  </v-container>
</template>

<script setup lang="ts">
import { Permission } from "~/model/generated/graphql";

definePageMeta({
  access: [Permission.QueryDeposits],
});
</script>
