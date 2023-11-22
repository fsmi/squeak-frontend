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
          <v-row
            v-if="total"
            class="h-full"
          >
            <v-btn-toggle
              v-model="totalWithDonation"
              @update:model-value="emit('update:donation', $event - total)"
              divided
              variant="outlined"
              class="h-full w-50"
            >
              <v-btn
                v-for="value in moneyValueCeil(total, [1,2,5])"
                :key="value"
                :value="value"
                style="width: 33%"
              >
                {{ 
                  moneyValueToString(value)
                }}
              </v-btn>
            </v-btn-toggle>
            <v-text-field
              :model-value="((totalWithDonation ?? total) / 100000).toFixed(2)"
              type="number"
              step="0.1"
              hide-spin-buttons
              density="comfortable"
              suffix="€"
              hide-details
              @update:model-value="emit('update:donation', Number($event) * 100000 - total)"
              class="h-full"
            />
          </v-row>
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
import { Permission } from '~/model/generated/graphql';

const props = defineProps({
  total: {
    type: Number,
    required: true,
  },
  donation: {
    type: Number,
  }
});

const emit = defineEmits<{
  (e: "update:donation", deposit: number): void
}>();
emit("update:donation", 0);

const totalWithDonation: Ref<number | undefined> = ref(undefined);

</script>