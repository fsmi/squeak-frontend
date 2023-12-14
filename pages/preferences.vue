<template>
  <NuxtLayout>
    <ClientOnly>
      <Preferences />
    </ClientOnly>
  </NuxtLayout>
</template>

<script setup>
import Preferences from '~/components/preference/Preferences.vue';
</script>
