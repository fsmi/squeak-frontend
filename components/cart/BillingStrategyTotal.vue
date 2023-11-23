<template>
  <v-table
    v-if="$useCart.prices.value !== null"
    style="border-collapse: collapse"
    class="my-4 ml-2"
  >
    <tbody>
      <tr>
        <td>{{ $t("cart.billingStrategies.total.totalWithDonationLabel") }}</td>
        <td>
          <v-row v-if="total" class="h-full">
            <!-- TODO: Fix somehow the styling -->
            <!-- <v-btn-toggle
              v-model="totalWithDonation"
              class="h-full w-50"
              divided
              variant="outlined"
              @update:model-value="emit('update:donation', $event - total)"
            >
              <v-btn
                v-for="value in moneyValueCeil(total, [1, 2, 5])"
                :key="value"
                :value="value"
                style="width: 33%"
              >
                {{ moneyValueToString(value) }}
              </v-btn>
            </v-btn-toggle> -->
            <v-col>
              <v-text-field
                class="h-full"
                :model-value="
                  moneyValueToHumanReadableString(totalWithDonation ?? total)
                "
                type="number"
                step="0.1"
                hide-spin-buttons
                density="comfortable"
                suffix="€"
                hide-details
                @update:model-value="
                  emit(
                    'update:donation',
                    toMoneyValue(Number($event))[0] - total,
                  )
                "
              />
            </v-col>
          </v-row>
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
import { moneyValueToHumanReadableString } from "~/utils/DataParsingService";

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

const totalWithDonation: Ref<number | undefined> = ref(undefined);
</script>
