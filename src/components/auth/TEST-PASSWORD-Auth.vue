<template>
  <BaseAuthForm
    @on:login="
      ({ username, password, next }) =>
        performLogin(username, password, props.provider, next)
    "
  />
</template>

<script setup lang="ts">
import BaseAuthForm from "./BaseAuthForm.vue";
import { performLogin } from "@/utils/AuthLogin";
const props = defineProps<{ provider: string }>();
</script>
