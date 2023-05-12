<template>
  <v-container id="container" fluid :class="mobile ? 'ma-0 pa-0' : ''">
    <v-row :class="mobile ? 'ma-0 pa-0' : ''">
      <v-col sm="12" md="8" :class="mobile ? 'ma-0 pa-0' : ''">
        <v-card
          :elevation="mobile ? 0 : 5"
          :variant="mobile ? 'flat' : 'elevated'"
          :class="mobile ? 'ma-0 pa-0' : 'pa-1 rounded-lg'"
        >
          <OrdersTable v-if="!mobile" />
          <OrderListMobile v-else />
        </v-card>
      </v-col>

      <v-col v-if="!mobile" cols="4">
        <CartCard />
      </v-col>
    </v-row>
    <ShowCartButton
      v-if="mobile"
      class="position-fixed"
      style="z-index: 99; right: 20px; bottom: 40px"
    />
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
