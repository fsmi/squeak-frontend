<template>
  <v-app-bar id="navbar" color="primary">
    <v-img
      class="mx-2 pointer"
      src="/img/logo-no-text.svg"
      max-height="40"
      max-width="40"
      contain
      color="surface"
      @click="$router.push('/')"
    />
    <v-app-bar-title class="pointer" @click="$router.push('/')">
      Klausurenverkauf
    </v-app-bar-title>
    <v-spacer />
    <v-btn href="/return-deposit">Protokollrückgabe</v-btn>
    <v-btn href="/" :prepend-icon="mdiFileDocumentOutline">
      Prüfungsauswahl
    </v-btn>
    <v-btn :icon="mdiCog" href="/settings" />
    <v-btn v-if="!user" href="/login" variant="outlined">Anmelden</v-btn>
    <v-btn v-if="!!user" @click="logout" variant="outlined"
      >{{ user.displayName }} - Abmelden</v-btn
    >
  </v-app-bar>
</template>

<script setup lang="ts">
import { mdiFileDocumentOutline, mdiCog } from "@mdi/js";
import { useNuxtApp } from "#app";

const { $auth } = useNuxtApp();
const { logout, user } = $auth;
</script>

<style>
.pointer {
  cursor: pointer;
}
</style>
