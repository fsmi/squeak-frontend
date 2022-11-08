<template>
  <v-app-bar id="navbar" class="pointer" color="primary">
    <v-img
      class="mx-2 pointer"
      src="/img/logo-no-text.svg"
      max-height="40"
      max-width="40"
      contain
      color="surface"
      @click="$router.push('/')"
    />
    <v-app-bar-title @click="$router.push('/')"
      >Klausurenverkauf</v-app-bar-title
    >
    <v-spacer></v-spacer>
    <v-btn href="return-deposit">Protokollrückgabe</v-btn>
    <v-btn href="/" :prepend-icon="mdiFileDocumentOutline"
      >Prüfungsauswahl</v-btn
    >
    <v-btn :icon="mdiCog" href="settings" />
    <v-btn v-if="!userData" href="login" variant="outlined">Anmelden</v-btn>
    <v-btn v-if="!!userData" @click="logout" variant="outlined"
      >{{ userData.displayName }} - Abmelden</v-btn
    >
  </v-app-bar>
</template>

<script setup lang="ts">
import { mdiFileDocumentOutline, mdiCog } from "@mdi/js";
import { useNuxtApp } from "#app";

const { $auth } = useNuxtApp();
const { logout, user } = $auth;
const userData = user;
</script>

<style>
.pointer {
  cursor: pointer;
}
</style>
