<template>
  <v-menu :close-on-content-click="false" open-on-click>
    <template #activator="{ props }">
      <v-btn v-bind="props" variant="text">
        <v-icon :icon="mdiCog" />
      </v-btn>
    </template>
    <v-list>
      <language-selector submenu open-on-hover highlight open-on-click>
        <template #activator="{ props }">
          <v-list-item
            :title="$t('navbar.quickSettings.language')"
            v-bind="props"
          />
        </template>
      </language-selector>
      <theme-selector submenu open-on-hover highlight open-on-click>
        <template #activator="{ props }">
          <v-list-item
            :title="$t('navbar.quickSettings.theme')"
            v-bind="props"
          />
        </template>
      </theme-selector>
      <v-list-item
        v-if="$auth.isAuthenticated"
        :title="$t('navbar.quickSettings.preferences')"
        to="/preferences"
      />
    </v-list>
  </v-menu>
</template>

<script lang="ts" setup>
import { mdiCog } from "@mdi/js";
import LanguageSelector from "./LanguageSelector.vue";
import ThemeSelector from "./ThemeSelector.vue";
import { useAuth } from "@/stores/auth.js";

const $auth = useAuth();
</script>

<style></style>
