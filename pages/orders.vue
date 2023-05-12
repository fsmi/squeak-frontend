<template>
  <v-container id="container" class="ma-0 pa-0" fluid>
    <v-row justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0" :class="{ 'pt-0': mobile }" sm="12" md="7">
        <v-card
          :elevation="mobile ? '0' : '5'"
          class="pa-5 mx-0 mx-md-2 rounded-lg"
        >
          <OrdersTable v-if="!mobile" />
          <OrderListMobile v-else />
        </v-card>
      </v-col>

      <v-col class="d-none d-md-inline" sm="12" md="5">
        <CartCard />
      </v-col>
    </v-row>
    <ShowCartButton />
  </v-container>
</template>

<script setup lang="ts">
import { useDisplay } from "vuetify";
import ShowCartButton from "~/components/cart/ShowCartButton.vue";
import OrderListMobile from "~/components/ordersTable/OrderListMobile.vue";
import { Permission } from "~/model/generated/graphql";

const { mobile } = useDisplay();

definePageMeta({
  access: [Permission.QueryOrders],
});
</script>
