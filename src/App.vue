<template>
  <v-app
    :class="[{ cheese: useCheeseCursor }, 'w-full']"
    style="width: 100vw !important"
  >
    <Toast />
    <Dialog />
    <Navbar />
    <ErrorViewer />
    <v-main>
      <InformationBanner />
      <RouterView />
    </v-main>
    <Footer />
  </v-app>
</template>
<script setup lang="ts">
import { RouterView } from "vue-router";
import Navbar from "@/components/Navbar.vue";
import Dialog from "@/components/Dialog.vue";
import Toast from "@/components/Toast.vue";
import Footer from "@/components/Footer.vue";
import { useTitle } from "@vueuse/core";
import { usePreferences } from "./stores/preferences";
import { storeToRefs } from "pinia";
import { useTheme } from "vuetify/lib/composables/theme";
import { useI18n } from "vue-i18n";
import { watch } from "vue";
import InformationBanner from "@/components/informationBanner/InformationBanner.vue";
import ErrorViewer from "./components/logViewer/logViewer.vue";

const $preferences = usePreferences();
const preferences = storeToRefs($preferences);
const useCheeseCursor = $preferences["_eastereggs.cheeseAsCursor.value"];
const $theme = useTheme();
const $i18n = useI18n();

watch(
  $preferences,
  () => {
    $theme.change(preferences["appearance.theme.value"].value);
    $i18n.locale.value = preferences["appearance.language.value"].value;
  },
  { immediate: true },
);

// TODO: Translate
useTitle("FSMI Klausurenverkauf");
</script>

<style>
:root {
  --animation-time: 0.25s;
}

.cheese * {
  cursor: url("/img/cheese_cursor.webp"), auto;
}

html {
  overflow-y: auto;
}

.animate {
  transition: all var(--animation-time);
}

.rotate {
  transform: rotate(180deg);
}

.anchor {
  padding-top: 80px;
  margin-top: -80px;
}
</style>
