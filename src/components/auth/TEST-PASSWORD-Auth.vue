<template>
  <BaseAuthForm
    @on:login="
      ({ username, password, next }) =>
        performLogin(username, password, 'test', next)
    "
  />
</template>

<script setup lang="ts">
import BaseAuthForm from "./BaseAuthForm.vue";
import { performLogin } from "@/utils/AuthLogin";
</script>
