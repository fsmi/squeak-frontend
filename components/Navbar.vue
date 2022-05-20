<template>
  <v-app-bar id="navbar"
    prominent
   >
    <v-app-bar-title>Squeak</v-app-bar-title>
    <v-spacer></v-spacer>
    <v-btn flat>Vorauswahl</v-btn>
    <v-btn flat>Protokoll einreichen</v-btn>
    <v-btn flat>Admin</v-btn>
  </v-app-bar>
</template>

<script setup lang="ts">

</script>

<style scoped>
#navbar{
  /* v-app-bar position is fixed by default. Seems like a bug. Check if fixed later */
  position: static !important;
}
</style>

