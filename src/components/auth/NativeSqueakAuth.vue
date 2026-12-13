<template>
  <BaseAuthForm
    @on:login="
      ({ username, password, next }) =>
        performLogin(username, password, provider, next)
    "
  />
</template>

<script setup lang="ts">
import BaseAuthForm from "./BaseAuthForm.vue";
import { performLogin } from "@/utils/AuthLogin";
defineProps<{ provider: string }>();
</script>
