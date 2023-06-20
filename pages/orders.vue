<template>
  <NuxtLayout name="with-cart">
    <OrderList />
  </NuxtLayout>
</template>

<script setup lang="ts">
import OrderList from "~/components/ordersList/OrderList.vue";
import { Permission } from "~/model/generated/graphql";

definePageMeta({
  access: [Permission.QueryOrders],
});
</script>
