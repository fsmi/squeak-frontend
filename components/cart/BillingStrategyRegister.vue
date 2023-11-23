<template>
  <v-table
    v-if="$useCart.prices.value !== null"
    style="border-collapse: collapse"
    class="my-4 ml-2"
  >
    <tbody>
      <tr>
        <td>{{ $t("cart.billingStrategies.register.cashGivenLabel") }}</td>
        <td>
          <v-row v-if="total" class="h-full">
            <!-- TODO: Fix somehow the styling -->
            <!-- <v-col>
              <v-btn-toggle
                v-model="given"
                divided
                variant="outlined"
                class="h-full w-50"
                @update:model-value="givenText = moneyValueToHumanReadableString($event)"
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
            </v-col> -->
            <v-col>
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
        </td>
      </tr>
      <tr v-if="$useCart.prices.value && given">
        <td>{{ $t("cart.billingStrategies.register.changeLabel") }}</td>
        <td class="text-right">{{ moneyValueToString(given - total) }}</td>
      </tr>
      <tr v-if="$useCart.prices.value && given">
        <td>{{ $t("cart.billingStrategies.register.changeGivenLabel") }}</td>
        <td>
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
              emit('update:donation', given!! - total - returned);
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
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
import { moneyValueToHumanReadableString } from "~/utils/DataParsingService";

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
