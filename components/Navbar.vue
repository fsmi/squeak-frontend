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
    <div style="width: 10em;">
      <v-select
      label="Raum"
      :items="rooms"
      density="compact"
      :hide-details="true"
      />
    </div>
    <v-btn v-if="!user" to="/login" nuxt variant="outlined"> Anmelden </v-btn>
    <v-btn v-if="!!user" variant="outlined" @click="logout">
      {{ user.displayName }} - Abmelden
    </v-btn>
  </v-app-bar>
</template>

<script setup lang="ts">
import { mdiFileDocumentOutline, mdiCog } from "@mdi/js";
import { useNuxtApp, navigateTo } from "#app";

const { $auth } = useNuxtApp();
const { logout, user } = $auth;
const userData = user;
const rooms = ["Info", "Mathe"];
</script>

<style>
.pointer {
  cursor: pointer;
}
</style>
