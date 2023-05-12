<template>
  <v-card
    elevation="5"
    color="primary"
    min-height="100"
    class="pa-1 text-indigo-darken-4 bg-quaternary rounded-lg"
  >
    <v-card-title class="font-weight-bold">
      {{ $t("cart.title") }}
    </v-card-title>
    <cart />
  </v-card>
</template>
<script lang="ts" setup>
const { t } = useI18n();
</script>
