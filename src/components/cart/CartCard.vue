<template>
  <v-card elevation="5" min-height="100" class="pa-1 rounded-lg">
    <v-card-title
      class="font-weight-bold text-h5 d-flex justify-space-between align-center pb-0 mb-0"
      style="font-size: large"
    >
      <h3 class="d-flex" style="align-self: end">
        {{ $t("cart.title") }}
      </h3>
      <v-spacer />
      <v-btn color="primary" @click="clear">
        <v-icon :icon="mdiCartRemove" />
      </v-btn>
    </v-card-title>
    <Cart />
  </v-card>
</template>
<script setup lang="ts">
import { useCart } from "@/stores/cart";
import { mdiCartRemove } from "@mdi/js";
import Cart from "./Cart.vue";

const { clear } = useCart();
</script>
