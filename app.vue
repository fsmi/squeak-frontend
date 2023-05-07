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
html {
    overflow-y: auto;
}
</style>
