<template>
  <div>
    <v-text-field v-model="orderFilter" label="Order Filter" />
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
            {{ order.lectures.map((lec) => lec.displayName).join(", ") }}
          </td>
          <td>{{ new Date(order.created).toLocaleDateString() }}</td>
          <td>
            <div style="display: flex; gap: 0.25em">
              <v-btn
                :icon="mdiCart"
                @click="() => loadOrder(order.id)"
                variant="flat"
              />
              <v-btn
                :icon="mdiCartPlus"
                @click="() => loadOrder(order.id, false)"
                variant="flat"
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
import gql from "graphql-tag";
import { computed, ref } from "vue";
import { watch } from "@vue/runtime-core";
import {
  mdiCart,
  mdiCartPlus,
} from "@mdi/js";
import { useCart } from "~/services/globalStateService";
import { Order, Query } from "~/gql/generated/graphql";

const cart = useCart();
const orderFilter = ref<string>("");

const { result, refetch } = useQuery<Query>(
  gql`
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
  `,
  { tagString: orderFilter.value }
);

const orders = computed(() => result.value?.orders.results || []);
watch(orderFilter, () => refetch({ tagString: orderFilter.value }));

function loadOrder(orderId: string, replace: boolean = true) {
  let order = orders.value.find((order: Order) => order.id == orderId);
  if (order!!) {
    if (replace) {
      cart.clearCart();
    }
    console.log(order);
    order.documents.forEach((doc) => {
      if (!cart.hasDocument(doc.id)) {
        cart.addDocument(doc.id);
      }
    });
  }
}

</script>
