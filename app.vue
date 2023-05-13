<template>
  <v-app>
    <Toast />
    <Navbar />
    <v-main>
      <TransactionOverview />
      <NuxtPage />
    </v-main>
    <Footer />
  </v-app>
</template>
<style>
:root {
  --animation-time: 0.25s;
}

html {
  overflow-y: auto;
}
</style>
<script setup>
  import { createUploadLink } from 'apollo-upload-client';
  useApollo().clients['default'].setLink(createUploadLink({
    uri: "https://api.squeak-test.fsmi.uni-karlsruhe.de/"
  }))
</script>