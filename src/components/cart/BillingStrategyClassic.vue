<template>
  <v-table
    v-if="useCart().prices !== null"
    style="border-collapse: collapse"
    class="my-4 ml-2"
  >
    <tbody>
      <tr>
        <td>{{ $t("cart.billingStrategies.classic.donationLabel") }}</td>
        <td>
          <MoneyInput
            v-model="_donation"
            class="h-full w-50 float-right"
            @update="emit('update:donation', toMoneyValue(Number($event))[0])"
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
import MoneyInput from "../core/MoneyInput.vue";

defineProps({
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

const _donation: Ref<number> = ref(0);
</script>
