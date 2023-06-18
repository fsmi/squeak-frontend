<template>
  <v-app>
    <Toast />
    <Dialog />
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
