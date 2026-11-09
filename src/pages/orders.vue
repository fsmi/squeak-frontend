<template>
  <WithCart>
    <OrderList
      v-model:data="data"
      v-model:filter="orderFilter"
      :item-disabled="
        (order) => $cart?.hasDocument(...order.documents.map((doc) => doc.id))
      "
      :clickable="entryClickable"
      :show-delete="$auth[Permission.DeleteOrders]"
      @click="addOrderToCart($event.id)"
      @delete="$orders.deleteOrder($event.id)"
    >
      <template #append="{ order }">
        <v-badge
          color="primary"
          :offset-x="5"
          :offset-y="5"
          location="bottom right"
          :content="
            '+' +
            (order.documents as { id: string }[]).reduce(
              (amount, doc) =>
                $cart.hasDocument(doc.id) ? amount : amount + 1,
              0,
            )
          "
        >
          <v-btn
            :disabled="
              $cart.hasDocument(...order.documents.map((doc) => doc.id)) ||
              (order.customerId !== undefined &&
                $cart.customerId !== undefined &&
                order.customerId !== $cart.customerId)
            "
            :icon="mdiCart"
            variant="text"
            @click="() => addOrderToCart(order.id)"
          />
        </v-badge>
      </template>
    </OrderList>
  </WithCart>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import OrderList from "@/components/ordersList/OrderList.vue";
import WithCart from "@/layouts/WithCart.vue";
import { usePaginatedData } from "@/utils/PaginatedData";
import {
  initialAmount,
  useOrders,
  type OrderQueryResult,
} from "@/stores/orders";
import { storeToRefs } from "pinia";
import { ref } from "vue";
import { useCart } from "@/stores/cart";
import { mdiCart } from "@mdi/js";
import { usePreferences } from "@/stores/preferences";
import { Permission } from "@/model/generated/graphql";
import { useAuth } from "@/stores/auth";

const entryClickable =
  storeToRefs(usePreferences())["preorder.clickableItem.value"];

const $auth = useAuth();
const $orders = useOrders();
const orderFilter = ref<string>("");
initialAmount.value = 25;

const $cart = useCart();
const addOrderToCart = (orderId: string) => {
  const order = $orders.data.find((order) => order.id == orderId);
  if (order) {
    $cart.addDocument(...order.documents);
    $cart.setCustomerId(order.customerId);
  }
};

const data = usePaginatedData(
  {
    isLoading: storeToRefs($orders).isQuerying,
    onFetchListener: (listener) =>
      ($orders.onFetchListener = (result) =>
        listener(result, result.orders.cursor)),
    refetch: (filters, itemsPerPage, cursor) => {
      $orders.refetch({
        filters: filters,
        count: itemsPerPage,
        next: cursor !== undefined,
      });
    },
    extractData: (_data: OrderQueryResult) => _data.orders.results,
    extractTotal: (_data: OrderQueryResult) => _data.orders.totalAvailable,
  },
  initialAmount.value,
  orderFilter,
  { TAG: "OrderList" },
);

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
