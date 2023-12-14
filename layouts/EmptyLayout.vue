<template>
    <v-container id="container" class="pa-5 mx-0 mx-md-2 rounded-lg" fluid>
      <slot />
    </v-container>
  </template>
  
  <script setup lang="ts">
  import { useDisplay } from "vuetify";
  
  const { mobile } = useDisplay();
  </script>
  
  <style scoped></style>
  