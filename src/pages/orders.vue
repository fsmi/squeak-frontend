<template>
  <WithCart>
    <OrderList />
  </WithCart>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import OrderList from "@/components/ordersList/OrderList.vue";
import WithCart from "@/layouts/WithCart.vue";

definePage({
  meta: {
    access: async () => {
      // This is currently a restriction of the unplug-vue-router package
      // This will be resolved as stated in https://github.com/posva/unplugin-vue-router/issues/231
      const permissions = (await import("@/model/generated/graphql"))
        .Permission;
      return [permissions.QueryOrders];
    },
  },
});
</script>
