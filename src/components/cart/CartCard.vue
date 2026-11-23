<template>
  <v-card
    ref="card"
    elevation="5"
    min-height="100"
    class="pa-1 rounded-lg"
    :class="{ bouncy: bouncyCart && !sticky }"
    :style="`--bounce-height: ${Math.max(scrollY - (cardRef?.$el?.offsetTop ?? 0), 0)}px`"
  >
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
              <v-btn
                v-tooltip="$t('cart.historyTooltip')"
                class="me-4"
                :icon="mdiHistory"
                :active="isHovering ?? false"
                :disabled="!$cart.historyAvailable"
                variant="flat"
                @click.stop="() => $cart.replaceByHistory()"
              />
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
import { mdiCartRemove, mdiHistory, mdiPin, mdiPinOff } from "@mdi/js";
import Cart from "./Cart.vue";
import CartAccounting from "./CartAccounting.vue";
import { computed, ref, useTemplateRef } from "vue";
import { usePreferences } from "@/stores/preferences";
import { storeToRefs } from "pinia";
import { useWindowScroll } from "@vueuse/core";
import type { VCard } from "vuetify/lib/components/index.js";

const $cart = useCart();
const cartExpanded = ref("cart");
const {
  "cart.sticky.value": sticky,
  "_eastereggs.bouncyCart.value": bouncyCart,
} = storeToRefs(usePreferences());
const pinIcon = computed(() => (sticky.value ? mdiPinOff : mdiPin));

const { y: scrollY } = useWindowScroll();
const cardRef = useTemplateRef<VCard>("card");
</script>
<style scoped>
@keyframes bounce {
  0% {
    transform: translateY(var(--bounce-height));
  }

  18% {
    transform: translateY(0);
  }

  32% {
    transform: translateY(calc(0.56 * var(--bounce-height)));
  }

  46% {
    transform: translateY(0);
  }

  58% {
    transform: translateY(calc(0.31 * var(--bounce-height)));
  }

  69% {
    transform: translateY(0);
  }

  78% {
    transform: translateY(calc(0.17 * var(--bounce-height)));
  }

  86% {
    transform: translateY(0);
  }

  93% {
    transform: translateY(calc(0.09 * var(--bounce-height)));
  }

  100% {
    transform: translateY(0);
  }
}
.bouncy {
  animation: bounce 2s ease 0s 1;
}
</style>
