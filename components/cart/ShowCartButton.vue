<template>
  <div
    class="d-md-none position-fixed"
    style="z-index: 99; right: 20px; bottom: 40px"
  >
    <v-slide-x-transition v-show="!showCart && !cartEmpty">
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
          <v-btn variant="outlined" @click="$useCart.clearCart()">
            ∀ <v-icon :icon="mdiCartRemove" />
          </v-btn>
          <v-btn
            variant="plain"
            :icon="mdiClose"
            @click="showCart = false"
          ></v-btn>
        </v-toolbar>
        <div v-if="cartEmpty">
          <div class="d-flex justify-center text-h5 mt-12 ma-2">
            <div><v-icon :icon="mdiBee"></v-icon></div>
          </div>
          <div class="d-flex justify-center text-h5 ma-2">
            {{ $t("cart.empty") }}
          </div>
          <div class="d-flex justify-center mt-12 ma-2">
            <v-btn
              variant="tonal"
              :prepend-icon="mdiCart"
              @click="
                showCart = false;
                navigateTo(localePath('/'));
              "
            >
              {{ $t("cart.backToSelection") }}
            </v-btn>
          </div>
        </div>
        <cart />
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { navigateTo } from "#app";
import {
  mdiBee,
  mdiCart,
  mdiCartOutline,
  mdiCartRemove,
  mdiClose,
} from "@mdi/js";
import { ComputedRef } from "vue";

const localePath = useLocalePath();

const { $useCart } = useNuxtApp();
const showCart = ref(false);

const cartEmpty: ComputedRef<boolean> = computed(() => {
  return $useCart?.get().value.documents.size == 0;
});

const cartSize: ComputedRef<number> = computed(() => {
  return $useCart?.get().value.documents.size;
});
</script>
