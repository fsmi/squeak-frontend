<template>
  <v-container
    v-if="useCartStore().cart.prices && total"
    class="my-0 py-0 ml-2"
    fluid
  >
    <v-row justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0 align-self-center" cols="4">
        {{ $t("cart.billingStrategies.register.cashGivenLabel") }}
      </v-col>
      <v-col class="px-0 mx-0" cols="8">
        <v-container v-if="total" class="ma-0 pa-0" fluid>
          <v-row justify="space-around" class="ma-0 pa-0">
            <v-col class="pa-0 ma-0" cols="12" lg="8">
              <v-btn-toggle
                v-model="given"
                divided
                variant="outlined"
                class="h-full"
                @update:model-value="
                  givenText = moneyValueToHumanReadableString($event)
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
                v-model="givenText"
                class="h-full"
                type="number"
                step="0.1"
                hide-spin-buttons
                density="comfortable"
                suffix="€"
                hide-details
                @update:model-value="given = toMoneyValue(Number($event))[0]"
                @update:focused="
                  ($event) => {
                    if (!$event) {
                      givenText = moneyValueToHumanReadableString(
                        given ?? total,
                      );
                    }
                  }
                "
              />
            </v-col>
          </v-row>
        </v-container>
      </v-col>
    </v-row>
    <v-row v-if="given" justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0 align-self-center" cols="4">
        {{ $t("cart.billingStrategies.register.changeLabel") }}
      </v-col>
      <v-col class="px-0 mx-0 text-right" cols="8">
        {{ moneyValueToString(given - total) }}
      </v-col>
    </v-row>
    <v-row v-if="given" justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0 align-self-center" cols="4">
        {{ $t("cart.billingStrategies.register.changeGivenLabel") }}
      </v-col>
      <v-col class="px-0 mx-0" cols="8">
        <v-text-field
          v-model="returnedText"
          class="h-full w-50 float-right"
          type="number"
          step="0.1"
          hide-spin-buttons
          density="comfortable"
          suffix="€"
          hide-details
          @update:model-value="
            returned = toMoneyValue(Number($event))[0];
            emit('update:donation', given - total - returned);
          "
          @update:focused="
            ($event) => {
              if (!$event) {
                returnedText = moneyValueToHumanReadableString(
                  returned ?? given!! - total,
                );
              }
            }
          "
        />
      </v-col>
    </v-row>
    <v-row v-if="given && returned" justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0 align-self-center" cols="4">
        {{ $t("cart.donationLabel") }}
      </v-col>
      <v-col class="px-0 mx-0 text-right" cols="8">
        {{ moneyValueToString(given - total - returned) }}
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { useCartStore } from "@/stores";
import { moneyValueCeil, moneyValueToHumanReadableString, moneyValueToString, toMoneyValue } from "@/utils/DataParsingService";
import type { Ref } from "vue";
import { watch } from "vue";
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

const givenText: Ref<string | undefined> = ref(
  moneyValueToHumanReadableString(props.total),
);
const given: Ref<number | undefined> = ref(undefined);
const returned: Ref<number | undefined> = ref(undefined);
const returnedText: Ref<string | undefined> = ref(undefined);
watch(given, (value) => {
  if (value) {
    returnedText.value = moneyValueToHumanReadableString(value - props.total);
  }
});
</script>
