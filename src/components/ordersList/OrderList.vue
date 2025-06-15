<template>
  <v-text-field
    v-model="orderFilter"
    variant="outlined"
    :label="$t('orders.filterLabel')"
    class="ma-2"
  />
  <v-list>
    <v-list-item
      v-for="order in orders"
      :key="order.id"
      :variant="
        $cart?.hasDocument(...order.documents.map((doc) => doc.id))
          ? 'tonal'
          : 'text'
      "
      class="rounded-lg mb-1"
    >
      <v-list-item-title
        >{{ order.tag }}
        <v-chip density="compact">
          {{ toCustomLocaleDateString(new Date(order.created)) }}
        </v-chip>
      </v-list-item-title>
      <v-list-item-subtitle class="text-wrap">
        {{ getCombinedNameString(order.lectures) }}
      </v-list-item-subtitle>
      <template #append>
        <v-badge
          color="primary"
          :offset-x="5"
          :offset-y="5"
          location="bottom right"
          :content="
            '+' +
            order.documents.reduce(
              (amount, doc) =>
                $cart.hasDocument(doc.id) ? amount : amount + 1,
              0,
            )
          "
        >
          <v-btn
            :disabled="
              $cart.hasDocument(...order.documents.map((doc) => doc.id))
            "
            :icon="mdiCart"
            variant="text"
            @click="() => addOrderToCart(order.id)"
          />
        </v-badge>
        <v-btn
          v-if="$auth.hasPermission(Permission.DeleteOrders)"
          :icon="mdiDelete"
          variant="text"
          @click="() => deleteConfirmOrder(order)"
        />
      </template>
    </v-list-item>
  </v-list>
</template>

<script setup lang="ts">
import { mdiCart, mdiDelete } from "@mdi/js";
import {
  useMutation,
  useQuery,
  type UseQueryReturn,
} from "@vue/apollo-composable";
import { ref, watch } from "vue";
import { graphql } from "@/model/generated";
import { Permission, type Order } from "@/model/generated/graphql";
import { getCombinedNameString } from "@/utils/DataParsingService";
import { useI18n } from "vue-i18n";
import { toCustomLocaleDateString } from "@/utils/Locale";
import { useMutationResult, useQueryResult } from "@/utils/ResultWrapper";
import { useToasts } from "@/stores/toasts";
import { useDialog } from "@/stores/dialog";
import { useCart } from "@/stores/cart";
import { useAuth } from "@/stores/auth";

const TAG = "OrderList";

const $dialog = useDialog();
const $cart = useCart();
const $auth = useAuth();
const $toast = useToasts();
const { t } = useI18n();
const orderFilter = ref<string>("");

const query = useQuery(
  graphql(`
    query orders($tagString: String) {
      orders(filters: [{ tag: $tagString }]) {
        results {
          id
          tag
          state
          created
          numPages
          documents {
            id
            public
            rating
            downloadable
            file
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
  `),
  { tagString: orderFilter.value },
);

const orders = ref<
  typeof query extends UseQueryReturn<infer T, infer U>
    ? // @ts-ignore
      T["orders"]["results"]
    : never[]
>([]);
useQueryResult(query, (result) => {
  orders.value = [...result.orders.results];
});
watch(orderFilter, () => query.refetch({ tagString: orderFilter.value }));
query.start();

const addOrderToCart = (orderId: string) => {
  const order = orders.value.find((order) => order.id == orderId);
  if (order) {
    $cart.addDocument(...order.documents);
  }
};

const mutateDeleteOrder = useMutation(
  graphql(`
    mutation deleteOrder($orderId: OrderId!) {
      deleteOrder(orderId: $orderId) {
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
useMutationResult(mutateDeleteOrder, (data) => {
  const deleteData = data.deleteOrder;
  if (deleteData.__typename === "Order") {
    query.refetch({ tagString: orderFilter.value });
    info(TAG, `Sucessfully deleted order ${deleteData.tag ?? deleteData.id}`);
    $toast.success(
      t("orders.deletedOrderToastMessage", {
        tag: deleteData.tag,
      }),
    );
    return;
  }
  error(TAG, `Failed deleting order`, deleteData);
  $toast.error(`${deleteData.errorCode} - ${deleteData.msg}`);
});

const deleteConfirmOrder = (order: Pick<Order, "tag" | "id">) => {
  $dialog.show({
    message: t("orders.deleteOrderDialog.message", {
      orderTag: order.tag,
    }),
    abortLabel: t("orders.deleteOrderDialog.abort"),
    confirmLabel: t("orders.deleteOrderDialog.confirm"),
    callbackFn: () => {
      info(TAG, `Attempting to delete order ${order.tag ?? order.id}`);
      mutateDeleteOrder.mutate({ orderId: order.id });
    },
  });
};
</script>
