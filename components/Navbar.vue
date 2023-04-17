<template>
  <v-app-bar id="navbar" color="primary">
    <v-img
      class="mx-2 pointer"
      src="img/logo-no-text.svg"
      max-height="40"
      max-width="40"
      contain
      color="surface"
      @click="
        () =>
          navigateTo('https://www.fsmi.uni-karlsruhe.de', { external: true })
      "
    />
    <v-app-bar-title class="pointer" @click="() => navigateTo(localePath('/'))">
      {{ $t("navbar.title") }}
    </v-app-bar-title>
    <v-spacer />
    <v-btn :to="localePath('/')" :prepend-icon="mdiFileDocumentOutline">
      {{ $t("navbar.examSelectionLink") }}
    </v-btn>
    <v-btn :to="localePath('/orders')" :prepend-icon="mdiBookmarkOutline">
      {{ $t("navbar.preorderLink") }}
    </v-btn>
    <v-btn
      :to="localePath('/return-deposit')"
      :prepend-icon="mdiFileUploadOutline"
    >
      {{ $t("navbar.protocolReturnLink") }}
    </v-btn>
    <v-btn :icon="mdiCog" :to="localePath('/settings')" />
    <v-btn
      v-if="!actor?.user"
      :to="localePath('/login')"
      variant="outlined"
      :prepend-icon="mdiLogin"
    >
      {{ $t("navbar.loginBtn") }}
    </v-btn>
    <v-btn
      v-if="!!actor?.user"
      variant="outlined"
      @click="logout"
      :prepend-icon="mdiLogout"
    >
      {{ actor.user.displayName }} - {{ $t("navbar.logoutBtn") }}
    </v-btn>
  </v-app-bar>
</template>

<script setup lang="ts">
import { navigateTo, useNuxtApp } from "#app";
import {
  mdiBookmarkOutline,
  mdiCog,
  mdiFileDocumentOutline,
  mdiFileUploadOutline,
  mdiLogin,
  mdiLogout,
} from "@mdi/js";

const { $auth } = useNuxtApp();
const { logout, actor } = $auth;
const localePath = useLocalePath();
</script>

<style>
.pointer {
  cursor: pointer;
}
</style>
