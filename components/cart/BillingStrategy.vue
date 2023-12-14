<template>
  <component
    :is="strategies.find((s) => s.title === (strategy ?? $usePreferences.getPreference('cart.billing.strategy')))!!.value"
    :total="total"
    :donation="donation"
  />
</template>
<script setup lang="ts">
import { Permission } from "~/model/generated/graphql";
import BillingStrategyClassic from "./BillingStrategyClassic.vue";
import BillingStrategyRegister from "./BillingStrategyRegister.vue";
import BillingStrategyTotal from "./BillingStrategyTotal.vue";

const strategies = [
  { title: "classic", value: BillingStrategyClassic },
  { title: "register", value: BillingStrategyRegister },
  { title: "total", value: BillingStrategyTotal },
];

defineProps<{
  strategy?: "classic" | "register" | "total";
  total: number;
  donation?: number;
}>();


</script>