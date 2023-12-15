<template>
  <v-container id="container" class="ma-0 pa-0" fluid>
    <v-card
      :elevation="mobile ? '0' : '5'"
      class="pa-5 mx-0 mx-md-2 rounded-lg"
    >
      <slot />
    </v-card>
  </v-container>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";

const { mobile } = useDisplay();
</script>

<style scoped></style>
