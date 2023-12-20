<template>
  <v-list-item>
    <v-list-item-title :id="address" class="anchor">
      {{ $t(`preferences.${address}._title`) }}
    </v-list-item-title>
    <template #append>
      <v-list-item-action>
        <v-select
          v-model="strategy"
          :items="strategies"
          item-value="title"
          @update:model-value="$preferences.setPreference(address, $event)"
        >
          <template #item="{ item, props: _props }">
            <v-list-item
              v-bind="_props"
              :title="$t(`cart.billingStrategies.${item.title}.name`)"
            />
          </template>
          <template #selection="{ item }">
            {{ $t(`cart.billingStrategies.${item.title}.name`) }}
          </template>
        </v-select>
      </v-list-item-action>
    </template>
  </v-list-item>
  <v-container class="py-0 my-4">
    <v-row class="justify-center">
      <v-col lg="8" cols="12" class="pa-0 ma-0">
        <v-sheet class="pa-0 ma-0" :border="true">
          <BillingStrategy
            :strategy="strategy"
            :total="toMoneyValue(10.49)[0]"
            :exams="toMoneyValue(5.49)[0]"
            :deposits="toMoneyValue(5)[0]"
          />
        </v-sheet>
      </v-col>
      <v-col lg="4" cols="12">
        {{
          $t(
            `preferences.cart.billing.strategy.strategies.${strategy}.description`,
          )
        }}
      </v-col>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import BillingStrategy from "@/components/cart/BillingStrategy.vue";
import BillingStrategyClassic from "@/components/cart/BillingStrategyClassic.vue";
import BillingStrategyRegister from "@/components/cart/BillingStrategyRegister.vue";
import BillingStrategyTotal from "@/components/cart/BillingStrategyTotal.vue";
import { usePreferences } from "@/stores/preferences";
import type { PreferenceKeys } from "@/stores/preferences";
import { toMoneyValue } from "@/utils/DataParsingService";
import { ref } from "vue";

const $preferences = usePreferences();

const props = defineProps<{
  address: PreferenceKeys;
}>();
const strategy = ref(
  $preferences.getPreference(props.address, "total") as
    | "classic"
    | "register"
    | "total",
);
const strategies = [
  { title: "classic", value: BillingStrategyClassic },
  { title: "register", value: BillingStrategyRegister },
  { title: "total", value: BillingStrategyTotal },
];
</script>
