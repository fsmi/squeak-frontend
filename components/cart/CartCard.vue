<template>
  <v-card elevation="5" min-height="100" class="pa-1 rounded-lg">
    <ClientOnly>
      <v-card-title
        class="font-weight-bold d-flex justify-space-between pb-0 mb-0"
      >
        <h3 class="d-flex" style="align-self: end">{{ $t("cart.title") }}</h3>
        <v-btn color="primary" @click="$useCart.clearCart()">
          <v-icon :icon="mdiCartRemove" />
        </v-btn>
      </v-card-title>
      <cart
    /></ClientOnly>
  </v-card>
</template>
<script setup lang="ts">
import { mdiCartRemove } from "@mdi/js";
</script>
