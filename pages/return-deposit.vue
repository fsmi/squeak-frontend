<template>
  <NuxtLayout>
    <UploadTable />
  </NuxtLayout>
</template>

<script setup lang="ts">
import { Permission } from "~/model/generated/graphql";

definePageMeta({
  access: [Permission.QueryDeposits],
});
</script>
