<template>
  <v-card elevation="5" min-height="100" class="pa-1 rounded-lg">
    <v-expansion-panels v-model="cartExpanded" class="ma-0 pa-0">
      <v-expansion-panel class="ma-0 pa-0" :elevation="0" value="cart">
        <v-hover>
          <template #default="{ isHovering, props }">
            <v-expansion-panel-title
              v-bind="props"
              class="font-weight-bold text-h5 d-flex justify-space-between align-center"
              style="font-size: large"
            >
              <h3>
                {{ $t("cart.title") }}
              </h3>
              <v-icon-btn
                v-ripple
                :active="isHovering ?? false"
                base-variant="flat"
                active-color="inverse-on-surface"
                :icon="pinIcon"
                class="ms-4"
                style="transform: rotate(30deg)"
                @click.stop="() => (sticky = !sticky)"
              />
              <v-spacer />
              <v-btn class="me-4" color="primary" @click.stop="$cart.clear()">
                <v-icon :icon="mdiCartRemove" />
              </v-btn>
            </v-expansion-panel-title>
          </template>
        </v-hover>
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
import { mdiCartRemove, mdiPin, mdiPinOff } from "@mdi/js";
import Cart from "./Cart.vue";
import CartAccounting from "./CartAccounting.vue";
import { computed, ref } from "vue";
import { usePreferences } from "@/stores/preferences";
import { storeToRefs } from "pinia";

const $cart = useCart();
const cartExpanded = ref("cart");
const { "cart.sticky.value": sticky } = storeToRefs(usePreferences());
const pinIcon = computed(() => (sticky.value ? mdiPinOff : mdiPin));
</script>
