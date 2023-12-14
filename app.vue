<template>
  <v-app>
    <Toast />
    <Dialog />
    <Navbar />
    <v-main>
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
