<template>
  <v-app-bar id="navbar" color="primary">
    <v-img
      class="mx-2 pointer"
      src="/img/logo-no-text.svg"
      max-height="40"
      max-width="40"
      contain
      color="surface"
      @click="() => navigateTo('/')"
    />
    <v-app-bar-title class="pointer" @click="() => navigateTo('/')">
      Klausurenverkauf
    </v-app-bar-title>
    <v-spacer />
    <v-btn to="/return-deposit" nuxt> Protokollrückgabe </v-btn>
    <v-btn to="/" nuxt :prepend-icon="mdiFileDocumentOutline">
      Prüfungsauswahl
    </v-btn>
    <v-btn to="/orders" nuxt> Vorauswahl </v-btn>
    <v-btn :icon="mdiCog" to="/settings" nuxt />
    <v-btn v-if="!actor?.user" to="/login" nuxt variant="outlined">
      Anmelden
    </v-btn>
    <v-btn v-if="!!actor?.user" variant="outlined" @click="logout">
      {{ actor.user.displayName }} - Abmelden
    </v-btn>
  </v-app-bar>
</template>

<script setup lang="ts">
import { navigateTo, useNuxtApp } from "#app";
import { mdiCog, mdiFileDocumentOutline } from "@mdi/js";

const { $auth } = useNuxtApp();
const { logout, actor } = $auth;
</script>

<style>
.pointer {
  cursor: pointer;
}
</style>
