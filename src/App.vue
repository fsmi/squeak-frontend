<template>
  <v-app class="w-full" style="width: 100vw !important">
    <Toast />
    <Dialog />
    <Navbar />
    <v-main>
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

// TODO: Translate
useTitle("FSMI Klausurenverkauf");
</script>

<style>
:root {
  --animation-time: 0.25s;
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
