<template>
  <v-expansion-panels class="w-100 ma-0 pa-0">
    <v-expansion-panel elevation="0">
      <v-expansion-panel-title>
        <div class="w-100">
          <span>{{ $t("cart.totalCostsLabel") }}</span>
          <span class="float-right">
            {{
              total === undefined
                ? $t("cart.loadingPricesLabel")
                : moneyValueToString(total)
            }}
          </span>
        </div>
      </v-expansion-panel-title>
      <v-expansion-panel-text>
        <v-table>
          <tbody>
            <tr>
              <td v-if="numPages" class="pr-2">
                {{ $t("cart.printLabelWithPages", { numPages }) }}
              </td>
              <td v-else class="pr-2">{{ $t("cart.printLabel") }}</td>
              <td class="text-right">
                {{
                  !$cart.prices
                    ? $t("cart.loadingPricesLabel")
                    : moneyValueToString(exams)
                }}
                <!-- todo: print price w/o deposit when implemented in backend -->
              </td>
            </tr>
            <tr>
              <td class="pr-2">{{ $t("cart.depositLabel") }}</td>
              <td class="text-right">
                {{
                  !$cart.prices
                    ? $t("cart.loadingPricesLabel")
                    : moneyValueToString(deposits)
                }}
              </td>
            </tr>
            <tr v-if="isAuthenticated">
              <td class="pr-2">{{ $t("cart.protocolPayoutLabel") }}</td>
              <td class="text-right">
                {{ moneyValueToString(protocolPayouts) }}
              </td>
            </tr>
            <tr v-if="isAuthenticated">
              <td class="pr-2">{{ $t("cart.protocolRewardPayoutLabel") }}</td>
              <td class="text-right">
                {{ moneyValueToString(reward) }}
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-expansion-panel-text>
    </v-expansion-panel>
  </v-expansion-panels>
  <component
    :is="
      strategies.find(
        (s) =>
          s.title === (strategy ?? $preferences['cart.billing.strategy.value']),
      )!!.value
    "
    v-if="useAuth().hasPermission(Permission.PrintDocuments)"
    :total="total"
    :donation="donation"
    @update:donation="emit('update:donation', $event)"
  />
</template>
<script setup lang="ts">
import { moneyValueToString } from "@/utils/DataParsingService";
import { Permission } from "@/model/generated/graphql";
import BillingStrategyClassic from "./BillingStrategyClassic.vue";
import BillingStrategyRegister from "./BillingStrategyRegister.vue";
import BillingStrategyTotal from "./BillingStrategyTotal.vue";
import { useCart } from "@/stores/cart";
import { usePreferences } from "@/stores/preferences";
import { useAuth } from "@/stores/auth";
import { storeToRefs } from "pinia";

const $cart = useCart();
const $preferences = usePreferences();
const isAuthenticated = storeToRefs(useAuth()).isAuthenticated;
const strategies = [
  { title: "classic", value: BillingStrategyClassic },
  { title: "register", value: BillingStrategyRegister },
  { title: "total", value: BillingStrategyTotal },
];
defineProps<{
  strategy?: "classic" | "register" | "total";
  total: number;
  exams: number;
  deposits: number;
  donation?: number;
  protocolPayouts?: number;
  reward?: number;
  numPages?: number;
}>();
const emit = defineEmits<{
  (e: "update:donation", v: number): void;
}>();
</script>
