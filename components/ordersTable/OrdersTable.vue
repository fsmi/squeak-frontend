<template>
  <div>
    <v-text-field
      v-model="orderFilter"
      variant="outlined"
      :label="$t('orders.filterLabel')"
      class="ma-2"
    />
    <v-table>
      <thead>
        <tr>
          <th>
            {{ $t("orders.ordersTable.tagColumnLabel") }}
          </th>
          <th>
            {{ $t("orders.ordersTable.lecturesColumnLabel") }}
          </th>
          <th>
            {{ $t("orders.ordersTable.createDateColumnLabel") }}
          </th>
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
              <ClientOnly>
                <v-btn
                  :disabled="$useCart.hasOrder(order.id)"
                  :icon="mdiCart"
                  variant="text"
                  @click="() => addOrderToCartOrReplace(order.id)"
                />
                <v-btn
                  :disabled="$useCart.hasOrder(order.id)"
                  :icon="mdiCartPlus"
                  variant="text"
                  @click="() => addOrderToCart(order.id)"
                />
              </ClientOnly>
            </div>
          </td>
        </tr>
      </tbody>
    </v-table>
  </div>
</template>

<script setup lang="ts">
import { useNuxtApp } from "#app";
import { mdiCart, mdiCartPlus } from "@mdi/js";
import { useQuery } from "@vue/apollo-composable";
import { computed, ref, watch } from "vue";
import { graphql } from "~/model/generated";
import { getCombinedNameString } from "~/utils/DataParsingService";

const { $useCart } = useNuxtApp();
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

function addOrderToCartOrReplace(orderId: string) {
  const order = orders.value.find((order) => order.id == orderId);
  if (order) {
    $useCart.clearCart();
    $useCart.addOrder([orderId, order.documents]);
  }
}

function addOrderToCart(orderId: string) {
  const order = orders.value.find((order) => order.id == orderId);
  if (order) {
    $useCart.addOrder([orderId, order.documents]);
  }
}
</script>
