<template>
  <v-app-bar id="navbar" color="primary">
    <v-img
      class="mx-2"
      src="/img/logo-no-text.svg"
      max-height="40"
      max-width="40"
      contain
      color="surface"
    />
    <v-app-bar-title>Klausurenverkauf</v-app-bar-title>
    <v-spacer></v-spacer>
    <v-btn :prepend-icon="mdiFileDocumentOutline">Prüfungsauswahl</v-btn>
    <v-btn v-if="!isLogin" href="login" variant="outlined">Login</v-btn>
    <v-btn v-if="isLogin" @click="logout">Logout</v-btn>
  </v-app-bar>
</template>

<script setup lang="ts">
import { mdiFileDocumentOutline } from "@mdi/js";
import { useNuxtApp } from "#app";

const { $auth } = useNuxtApp();
const { isLogin, logout } = $auth;
</script>
