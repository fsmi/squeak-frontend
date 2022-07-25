<template>
  <v-app-bar id="navbar" color="primary">
    <v-img
      class="mx-2"
      src="/img/logo-no-text.svg"
      max-height="40"
      max-width="40"
      contain
      color="surface"
    ></v-img>
    <v-app-bar-title>Klausurenverkauf</v-app-bar-title>
    <v-spacer></v-spacer>
    <v-btn :prepend-icon="mdiFileDocumentOutline">Prüfungsauswahl</v-btn>
  </v-app-bar>
</template>

<script setup lang="ts">
import { mdiFileDocumentOutline } from "@mdi/js";
</script>
