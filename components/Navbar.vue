<template>
  <v-app-bar
    prominent
   >
    <v-app-bar-title>Squeak</v-app-bar-title>
    <v-spacer></v-spacer>
    <v-btn flat>Vorauswahl</v-btn>
    <v-btn flat>Protokoll einreichen</v-btn>
    <v-btn flat>Admin</v-btn>
  </v-app-bar>
</template>

<script lang="ts">
  export default defineComponent({
    name: 'Navbar',
  });
</script>

<style scoped>
</style>
