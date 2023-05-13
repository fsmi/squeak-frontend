<template>
  <v-card elevation="5" min-height="100" class="pa-1 rounded-lg">
    <v-card-title class="font-weight-bold d-flex justify-space-between">
      {{ $t("cart.title") }}
      <v-btn color="primary" @click="$useCart.clearCart()">
        ∀ <v-icon :icon="mdiDelete" />
      </v-btn>
    </v-card-title>
    <cart />
  </v-card>
</template>
<script setup lang="ts">
import { mdiDelete } from "@mdi/js";
</script>
