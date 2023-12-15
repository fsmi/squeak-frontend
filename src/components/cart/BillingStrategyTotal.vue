<template>
  <v-container v-if="useCartStore().cart.prices && total" class="my-4 ml-2" fluid>
    <v-row justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0 align-self-center" cols="4">
        {{ $t("cart.billingStrategies.total.totalWithDonationLabel") }}
      </v-col>
      <v-col class="px-0 mx-0" cols="8">
        <v-container v-if="total" class="ma-0 pa-0" fluid>
          <v-row justify="space-around" class="ma-0 pa-0">
            <v-col class="pa-0 ma-0" cols="12" lg="8">
              <v-btn-toggle
                v-model="totalWithDonation"
                class="h-full w-full"
                divided
                variant="outlined"
                @update:model-value="
                  totalWithDonationText =
                    moneyValueToHumanReadableString($event);
                  emit('update:donation', $event - total);
                "
              >
                <v-btn
                  v-for="value in moneyValueCeil(total, [1, 2, 5])"
                  :key="value"
                  :value="value"
                  style="width: 33%"
                >
                  {{ moneyValueToString(value) }}
                </v-btn>
              </v-btn-toggle>
            </v-col>
            <v-col class="pa-0 ma-0" cols="12" lg="4">
              <v-text-field
                class="h-full"
                :model-value="totalWithDonationText"
                type="number"
                step="0.1"
                hide-spin-buttons
                density="comfortable"
                suffix="€"
                hide-details
                @update:model-value="
                  totalWithDonation = toMoneyValue(Number($event))[0];
                  emit(
                    'update:donation',
                    toMoneyValue(Number($event))[0] - total,
                  );
                "
                @update:focused="
                  ($event) => {
                    if (!$event) {
                      totalWithDonationText =
                        moneyValueToHumanReadableString(totalWithDonation);
                    }
                  }
                "
              />
            </v-col>
          </v-row>
        </v-container>
      </v-col>
    </v-row>
    <v-row v-if="totalWithDonation" justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0 align-self-center" cols="4">
        {{ $t("cart.donationLabel") }}
      </v-col>
      <v-col class="px-0 mx-0 text-right" cols="8">
        {{ moneyValueToString(totalWithDonation - total) }}
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { useCartStore } from "@/stores";
import { moneyValueCeil, moneyValueToHumanReadableString, moneyValueToString, toMoneyValue } from "@/utils/DataParsingService";
import type { Ref } from "vue";
import { ref } from "vue";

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

const totalWithDonation: Ref<number | undefined> = ref(undefined);
const totalWithDonationText: Ref<string | undefined> = ref(
  moneyValueToHumanReadableString(props.total),
);
</script>
