<template>
  <v-app>
    <Toast />
    <Navbar />
    <v-main>
      <ClientOnly>
        <TransactionOverview />
      </ClientOnly>
      <NuxtPage />
    </v-main>
    <Footer />
  </v-app>
</template>
