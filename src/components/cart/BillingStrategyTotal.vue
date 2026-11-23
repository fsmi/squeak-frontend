<template>
  <v-container v-if="useCart().prices && total !== undefined" fluid>
    <v-row justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0 align-self-center" cols="4">
        {{ $t("cart.billingStrategies.total.totalWithDonationLabel") }}
      </v-col>
      <v-col class="px-0 mx-0" cols="8">
        <v-container class="ma-0 pa-0" fluid>
          <v-row justify="space-around" class="ma-0 pa-0">
            <v-col class="pa-0 ma-0" cols="12" xl="8">
              <v-btn-toggle
                v-if="total >= 0"
                v-model="totalWithDonation"
                class="h-full w-100"
                divided
                variant="outlined"
                @update:model-value="
                  emit('update:donation', ($event ?? total) - total)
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
            <v-col class="pa-0 ma-0" cols="12" xl="4">
              <MoneyInput
                v-model="totalWithDonation"
                :minimum="total"
                @update:model-value="
                  emit('update:donation', ($event ?? total) - total)
                "
              />
            </v-col>
          </v-row>
        </v-container>
      </v-col>
    </v-row>
    <v-row
      v-if="totalWithDonation && totalWithDonation != total"
      justify="space-around"
      class="ma-0 pa-0"
    >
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
import { useCart } from "@/stores/cart";
import { moneyValueCeil, moneyValueToString } from "@/utils/DataParsingService";
import type { Ref } from "vue";
import { ref, watch } from "vue";
import MoneyInput from "@/components/form/MoneyForm.vue";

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
  props,
  () => (totalWithDonation.value = props.total + (props.donation ?? 0)),
);

const totalWithDonation: Ref<number> = ref(props.total);
</script>
