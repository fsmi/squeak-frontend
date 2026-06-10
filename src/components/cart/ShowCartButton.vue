<template>
  <div
    class="d-md-none position-fixed"
    style="z-index: 99; right: 20px; bottom: 40px"
  >
    <v-slide-x-transition v-show="!showCart && !useCart().isEmpty">
      <v-badge :content="cartSize" color="indigo">
        <v-btn
          variant="elevated"
          :prepend-icon="mdiCartOutline"
          rounded
          color="primary"
          @click="showCart = true"
        >
          {{ $t("cart.showCartButtonText") }}
        </v-btn>
      </v-badge>
    </v-slide-x-transition>
    <v-dialog
      v-model="showCart"
      fullscreen
      transition="dialog-bottom-transition"
    >
      <v-card class="text-indigo-darken-4">
        <v-toolbar color="primary">
          <v-toolbar-title>
            {{ $t("cart.title") }}
          </v-toolbar-title>
          <v-spacer />
          <v-btn variant="outlined" @click="$cart.clear()">
            ∀ <v-icon :icon="mdiCartRemove" />
          </v-btn>
          <v-btn
            variant="plain"
            :icon="mdiClose"
            @click="showCart = false"
          ></v-btn>
        </v-toolbar>
        <div>
          <Cart />
          <CartAccounting />
        </div>
        <div v-if="useCart().isEmpty" class="d-flex justify-center mt-12 ma-2">
          <v-btn
            variant="tonal"
            :prepend-icon="mdiCart"
            @click="
              showCart = false;
              router.push(localePath('/'));
            "
          >
            {{ $t("cart.backToSelection") }}
          </v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import router from "@/router";
import { useCart } from "@/stores/cart";
import { mdiCart, mdiCartOutline, mdiCartRemove, mdiClose } from "@mdi/js";
import type { ComputedRef } from "vue";
import { computed } from "vue";
import { ref } from "vue";
import { useLocalePath } from "vue-i18n-routing";
import Cart from "./Cart.vue";
import CartAccounting from "./CartAccounting.vue";

const $cart = useCart();
const localePath = useLocalePath();
const showCart = ref(false);

const cartSize: ComputedRef<number> = computed(() => {
  return Object.keys($cart.cart.documents).length;
});
</script>
