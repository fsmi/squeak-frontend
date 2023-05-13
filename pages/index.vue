<template>
  <v-container id="container" class="ma-0 pa-0" fluid>
    <v-row justify="space-around" class="ma-0 pa-0">
      <ClientOnly>
        <v-col class="px-0 mx-0" :class="{ 'pt-0': mobile }" sm="12" md="8">
          <DocumentSelectionCard />
        </v-col>

        <ShowCartButton />
        <v-col class="d-none d-md-inline" sm="12" md="4">
          <CartCard />
        </v-col>
      </ClientOnly>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";
import CartCard from "~/components/cart/CartCard.vue";
import ShowCartButton from "~/components/cart/ShowCartButton.vue";
import DocumentSelectionCard from "~/components/documentTable/DocumentSelectionCard.vue";

const { mobile } = useDisplay();
</script>
