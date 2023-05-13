<template>
  <div class="h-0 w-100 d-flex flex-column align-center">
    <div
      class="d-flex flex-column align-center"
      style="position: fixed; z-index: 3; top: 70px"
    >
      <v-alert
        v-for="toast in toasts"
        :key="toast.deleteAt"
        :type="toast.color"
        style="margin-top: 10px"
        :icon="toast.icon"
        closable
      >
        {{ toast.message }}
      </v-alert>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";

const { $toast } = useNuxtApp();
const toasts = $toast.toasts();
</script>
