<template>
  <v-table
    v-if="useCartStore().cart.prices !== null"
    style="border-collapse: collapse"
    class="my-4 ml-2"
  >
    <tbody>
      <tr>
        <td>{{ $t("cart.billingStrategies.classic.donationLabel") }}</td>
        <td>
          <v-text-field
            class="h-full w-50 float-right"
            :model-value="donationText"
            type="number"
            step="0.1"
            hide-spin-buttons
            density="comfortable"
            suffix="€"
            hide-details
            @update:model-value="
              donationValue = toMoneyValue(Number($event))[0];
              emit('update:donation', toMoneyValue(Number($event))[0]);
            "
            @update:focused="
              ($event) => {
                if (!$event) {
                  donationText = moneyValueToHumanReadableString(donationValue);
                }
              }
            "
          />
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
import { useCartStore } from '@/stores';
import { moneyValueToHumanReadableString, toMoneyValue } from '@/utils/DataParsingService';
import type { Ref } from 'vue';
import { ref } from 'vue';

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

const donationValue: Ref<number | undefined> = ref(undefined);
const donationText: Ref<string | undefined> = ref("0.00");
</script>
