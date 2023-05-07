<template>
  <ClientOnly>
    <v-container id="container" class="ma-0 pa-0" fluid>
      <v-row justify="space-around" class="ma-0 pa-0">
        <v-col class="px-0 mx-0" :class="{ 'pt-0': mobile }" sm="12" md="7">
          <DocumentSelectionCard />
        </v-col>

        <v-col v-if="!mobile" sm="12" md="4">
          <CartCard />
        </v-col>

        <ShowCartButton
          v-else
          class="position-fixed"
          style="z-index: 99; right: 20px; bottom: 40px"
        />
      </v-row>
    </v-container>
  </ClientOnly>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";
import CartCard from "~/components/cart/CartCard.vue";
import ShowCartButton from "~/components/cart/ShowCartButton.vue";
import DocumentSelectionCard from "~/components/documentTable/DocumentSelectionCard.vue";

const { mobile } = useDisplay();
</script>
