<template>
  <div>
    <v-text-field v-model="orderFilter" label="Vorauswahlfilter" />
    <v-table>
      <thead>
        <tr>
          <th class="text-left">Bezeichner</th>
          <th class="text-left">Vorlesungen</th>
          <th class="text-left">Erstellt</th>
          <th />
        </tr>
      </thead>
      <tbody>
        <tr v-for="order in orders" :key="order.id">
          <td>{{ order.tag }}</td>
          <td>
            {{ getCombinedNameString(order.lectures) }}
          </td>
          <td>{{ new Date(order.created).toLocaleDateString() }}</td>
          <td>
            <div style="display: flex; gap: 0.25em">
              <v-btn
                :disabled="cart.hasOrder(order.id)"
                :icon="mdiCart"
                variant="flat"
                @click="() => addOrderToCartOrReplace(order.id)"
              />
              <v-btn
                :disabled="cart.hasOrder(order.id)"
                :icon="mdiCartPlus"
                variant="flat"
                @click="() => addOrderToCart(order.id)"
              />
            </div>
          </td>
        </tr>
      </tbody>
    </v-table>
  </div>
</template>

<script lang="ts" setup>
import { useQuery } from "@vue/apollo-composable";
import { computed, ref, watch } from "vue";
import { mdiCart, mdiCartPlus } from "@mdi/js";
import { useCart } from "~/services/globalStateService";
import { Order } from "~/gql/generated/graphql";
import { graphql } from "~/gql/generated";
import { getCombinedNameString } from "~/util/DataParsingService";

const cart = useCart();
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
            file
            type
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

const orders = computed<Order>(() => result.value?.orders.results || []);
watch(orderFilter, () => refetch({ tagString: orderFilter.value }));

function addOrderToCartOrReplace(orderId: string) {
  const order: Order = orders.value.find((order: Order) => order.id == orderId);
  if (order) {
    cart.clearCart();
    cart.addOrder([orderId, order.documents]);
  }
}

function addOrderToCart(orderId: string) {
  const order: Order = orders.value.find((order: Order) => order.id == orderId);
  if (order) {
    cart.addOrder([orderId, order.documents]);
  }
}
</script>
