<template>
  <div
    style="
      position: absolute;
      z-index: 3;
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      /*TODO Remove after navbar margin fix*/
      top: 70px;
    "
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
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";

const { $toast } = useNuxtApp();
const toasts = $toast.toasts();
</script>
