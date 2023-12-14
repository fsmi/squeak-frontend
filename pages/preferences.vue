<template>
  <EmptyLayout>
    <ClientOnly>
      <Preferences />
    </ClientOnly>
  </EmptyLayout>
</template>

<script setup>
import Preferences from "~/components/preference/Preferences.vue";
import EmptyLayout from "~/layouts/EmptyLayout.vue";
</script>
