<template>
  <v-table v-if="useCart().prices !== null" style="border-collapse: collapse">
    <tbody>
      <tr>
        <td>{{ $t("cart.billingStrategies.classic.donationLabel") }}</td>
        <td>
          <MoneyInput
            v-if="total >= 0"
            v-model="_donation"
            class="h-full w-100 float-right"
            :minimum="toMoneyValue(0)[0]"
            @update:model-value="emit('update:donation', _donation)"
          />
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
import { useCart } from "@/stores/cart";
import { toMoneyValue } from "@/utils/DataParsingService";
import type { Ref } from "vue";
import { ref } from "vue";
import MoneyInput from "../form/MoneyForm.vue";
import { watch } from "vue";

const props = defineProps({
  total: {
    type: Number,
    required: true,
  },
  donation: {
    type: Number,
    default: undefined,
  },
});

const emit = defineEmits<{
  (e: "update:donation", deposit: number): void;
}>();
emit("update:donation", 0);
watch(
  () => props.total,
  () => {
    _donation.value = 0;
  },
);

const _donation: Ref<number> = ref(0);
</script>
