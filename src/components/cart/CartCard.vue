<template>
  <v-card elevation="5" min-height="100" class="pa-1 rounded-lg">
    <v-expansion-panels v-model="cartExpanded" class="ma-0 pa-0">
      <v-expansion-panel class="ma-0 pa-0" :elevation="0" value="cart">
        <v-expansion-panel-title
          class="font-weight-bold text-h5 d-flex justify-space-between align-center"
          style="font-size: large"
        >
          <h3 class="d-flex" style="align-self: end">
            {{ $t("cart.title") }}
          </h3>
          <v-spacer />
          <v-btn class="me-4" color="primary" @click.stop="$cart.clear()">
            <v-icon :icon="mdiCartRemove" />
          </v-btn>
        </v-expansion-panel-title>
        <v-expansion-panel-text>
          <Cart />
        </v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
    <CartAccounting />
  </v-card>
</template>
<script setup lang="ts">
import { useCart } from "@/stores/cart";
import { mdiCartRemove } from "@mdi/js";
import Cart from "./Cart.vue";
import CartAccounting from "./CartAccounting.vue";
import { ref } from "vue";

const $cart = useCart();
const cartExpanded = ref("cart");
</script>
