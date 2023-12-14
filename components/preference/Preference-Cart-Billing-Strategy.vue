<template>
  <v-select 
    v-model="strategy"
    :items="strategies"
    item-value="title"
    @update:model-value="
      $usePreferences.setPreference(address, $event)
    "
  >
    <template #item="{ item, props }">
      <v-list-item v-bind="props" :title="$t(`cart.billingStrategies.${item.title}.name`)" />
    </template>
    <template #selection="{ item }">
      {{ $t(`cart.billingStrategies.${item.title}.name`) }}
    </template>
  </v-select>
  <component
    :is="strategies.find((s) => s.title === strategy)!!.value"
    :total="toMoneyValue(10.49)[0]"
  />
</template>
<script setup lang="ts">
import BillingStrategyClassic from "~/components/cart/BillingStrategyClassic.vue";
import BillingStrategyRegister from "~/components/cart/BillingStrategyRegister.vue";
import BillingStrategyTotal from "~/components/cart/BillingStrategyTotal.vue";

const { $usePreferences } = useNuxtApp();

const props = defineProps<{
  address: string;
}>();
const strategy = ref($usePreferences.getPreference(props.address, "total"))
const strategies = [
  { title: "classic", value: BillingStrategyClassic },
  { title: "register", value: BillingStrategyRegister },
  { title: "total", value: BillingStrategyTotal },
];
</script>