<template>
  <div>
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
          $useCart?.hasDocument(...order.documents.map((doc) => doc.id))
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
          <ClientOnly>
            <v-btn
              :disabled="
                $useCart.hasDocument(...order.documents.map((doc) => doc.id))
              "
              :icon="mdiCartPlus"
              variant="text"
              @click="() => addOrderToCart(order.id)"
            />
            <v-btn
              :icon="mdiCart"
              variant="text"
              @click="() => addOrderToCartOrReplace(order.id)"
            />
            <v-btn
              v-if="$hasPermission(Permission.DeleteOrders)"
              :icon="mdiDelete"
              variant="text"
              @click="() => deleteConfirmOrder(order)"
            />
          </ClientOnly>
        </template>
      </v-list-item>
    </v-list>
  </div>
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";
import { mdiCart, mdiCartPlus, mdiDelete } from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { computed, ref, watch } from "vue";
import { graphql } from "~/model/generated";
import { Order, Permission } from "~/model/generated/graphql";
import { getCombinedNameString } from "~/utils/DataParsingService";

const { $useCart, $toast, $dialog } = useNuxtApp();
const { t } = useI18n();
const orderFilter = ref<string>("");

const { result, refetch } = useQuery(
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
  { tagString: orderFilter.value }
);

const orders = computed(() => result.value?.orders.results || []);
watch(orderFilter, () => refetch({ tagString: orderFilter.value }));

const addOrderToCartOrReplace = (orderId: string) => {
  const order = orders.value.find((order) => order.id == orderId);
  if (order) {
    $useCart.clearCart();
    $useCart.addDocument(...order.documents);
  }
};

const addOrderToCart = (orderId: string) => {
  const order = orders.value.find((order) => order.id == orderId);
  if (order) {
    $useCart.addDocument(...order.documents);
  }
};

const { mutate: mutateDeleteOrder } = useMutation(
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
  `)
);
const deleteConfirmOrder = (order: Pick<Order, "tag" | "id">) => {
  const deleteOrder = async () => {
    const deleteResult = await mutateDeleteOrder({ orderId: order.id });
    useCatchError(deleteResult, (data) => {
      const deleteData = data.deleteOrder;
      if (deleteData.__typename === "Order") {
        if (!result.value) return;
        result.value.orders.results = result.value.orders.results.filter(
          (order) => order.id !== deleteData.id
        );
        $toast.success(
          t("orders.deletedOrderToastMessage", {
            tag: deleteData.tag,
          })
        );
        return;
      }
      $toast.error(`${deleteData.errorCode} - ${deleteData.msg}`);
    });
  };
  $dialog.show({
    message: t("orders.deleteOrderDialog.message", {
      orderTag: order.tag,
    }),
    abortLabel: t("orders.deleteOrderDialog.abort"),
    confirmLabel: t("orders.deleteOrderDialog.confirm"),
    callbackFn: deleteOrder,
  });
};
</script>
