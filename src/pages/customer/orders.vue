<template>
  <WithCart>
    <OrderList
      v-model:data="data"
      v-model:filter="orderFilter"
      :show-delete="$auth[Permission.DeleteOwnOrders]"
      @delete="deleteOrder($event.id)"
    />
  </WithCart>
</template>

<script setup lang="ts">
import { definePage } from "vue-router/auto";
import OrderList from "@/components/ordersList/OrderList.vue";
import WithCart from "@/layouts/WithCart.vue";
import { usePaginatedData } from "@/utils/PaginatedData";
import { ref } from "vue";
import { graphql } from "@/model/generated";
import { useToasts } from "@/stores/toasts";
import { useAuth } from "@/stores/auth";
import { Permission, type Order } from "@/model/generated/graphql";
import { useI18n } from "vue-i18n";
import { useMutationResult } from "@/utils/ResultWrapper";
import { useMutation } from "@vue/apollo-composable";

const TAG = "CustomerOrders";

const orderQuery = graphql(`
  query ownOrders($tagString: String, $itemsPerPage: Int!, $cursor: Cursor) {
    ownOrders(
      filters: [{ tag: $tagString }]
      count: $itemsPerPage
      cursor: $cursor
    ) {
      totalAvailable
      cursor
      results {
        id
        tag
        state
        created
        documents {
          id
          public
          rating
          type
          semester
          numPages
          examiners {
            displayName
          }
          lectures {
            id
            displayName
          }
        }
        lectures {
          id
          displayName
        }
      }
    }
  }
`);

const mutateDeleteOrder = useMutation(
  graphql(`
    mutation deleteOwnOrder($orderId: OrderId!) {
      deleteOwnOrder(orderId: $orderId) {
        __typename
        ... on Order {
          id
          tag
        }
        ... on Error {
          msg
          errorCode
        }
      }
    }
  `),
);

const $auth = useAuth();
const $toast = useToasts();
const $t = useI18n().t;

const orderFilter = ref<string>("");

const data = usePaginatedData(
  {
    query: orderQuery,
    additionalFetchData: () => {},
    extractCursor: (data) => data.ownOrders.cursor,
    extractData: (data) => data.ownOrders.results,
    extractTotal: (data) => data.ownOrders.totalAvailable,
  },
  10,
  orderFilter,
  { TAG: "CustomerOrderList" },
);

useMutationResult(mutateDeleteOrder, (result) => {
  const resultData = result.deleteOwnOrder;
  if (resultData.__typename === "Order") {
    const index = data.pageItems.value.findIndex((s) => s.id === resultData.id);
    if (index >= 0) {
      data.deleteAtPageIndex(index);
    }

    info(TAG, `Sucessfully deleted order ${resultData.tag ?? resultData.id}`);
    $toast.success(
      $t("orders.deletedOrderToastMessage", {
        tag: resultData.tag,
      }),
    );
  } else {
    error(TAG, `Failed deleting order`, resultData);
    $toast.error(`${resultData.errorCode} - ${resultData.msg}`);
  }
});
const deleteOrder = (orderId: Order["id"]) => {
  if (!$auth.hasPermission(Permission.DeleteOwnOrders)) {
    error(TAG, `Failed deleting order due to insufficient permissions`);
    $toast.error(
      $t("_permissionMissing", { permission: Permission.DeleteOwnOrders }),
    );
    return;
  }
  mutateDeleteOrder.mutate({
    orderId,
  });
};

definePage({
  meta: {
    access: async () => {
      // This is currently a restriction of the unplug-vue-router package
      // This will be resolved as stated in https://github.com/posva/unplugin-vue-router/issues/231
      const permissions = (await import("@/model/generated/graphql"))
        .Permission;
      return [permissions.QueryOwnOrders];
    },
  },
});
</script>
