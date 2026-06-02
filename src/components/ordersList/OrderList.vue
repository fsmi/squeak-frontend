<template>
  <v-text-field
    v-model="orderFilter"
    variant="outlined"
    :label="$t('orders.filterLabel')"
    class="ma-2"
  />
  <v-list>
    <v-list-item
      v-for="order in $orders.data"
      :key="order.id"
      :variant="
        $cart?.hasDocument(...order.documents.map((doc) => doc.id))
          ? 'tonal'
          : 'text'
      "
      class="rounded-lg mb-1"
      :ripple="entryClickable"
      :class="{ 'not-clickable': !entryClickable }"
      @click="
        if (entryClickable) {
          addOrderToCart(order.id);
        }
      "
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
          v-if="$auth[Permission.DeleteOrders]"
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
import { ref, watch } from "vue";
import { Permission, type Order } from "@/model/generated/graphql";
import { getCombinedNameString } from "@/utils/DataParsingService";
import { useI18n } from "vue-i18n";
import { toCustomLocaleDateString } from "@/utils/Locale";
import { useDialog } from "@/stores/dialog";
import { useCart } from "@/stores/cart";
import { useAuth } from "@/stores/auth";
import { useOrders } from "@/stores/orders";
import { storeToRefs } from "pinia";
import { usePreferences } from "@/stores/preferences";

const TAG = "OrderList";

const $dialog = useDialog();
const $cart = useCart();
const $auth = useAuth();
const { t } = useI18n();
const entryClickable =
  storeToRefs(usePreferences())["preorder.clickableItem.value"];
const orderFilter = ref<string>("");

const $orders = useOrders();

watch(orderFilter, () => $orders.refetch(orderFilter.value));

const addOrderToCart = (orderId: string) => {
  const order = $orders.data.find((order) => order.id == orderId);
  if (order) {
    $cart.addDocument(...order.documents);
  }
};

const deleteConfirmOrder = (order: Pick<Order, "tag" | "id">) => {
  $dialog.show({
    message: t("orders.deleteOrderDialog.message", { orderTag: order.tag }),
    abortLabel: t("orders.deleteOrderDialog.abort"),
    confirmLabel: t("orders.deleteOrderDialog.confirm"),
    callbackFn: () => {
      info(TAG, `Attempting to delete order ${order.tag ?? order.id}`);
      $orders.deleteOrder(order.id);
    },
  });
};
</script>
<style lang="scss">
.not-clickable {
  cursor: default !important;

  & .v-list-item__overlay {
    opacity: 0 !important;
  }
}
</style>
