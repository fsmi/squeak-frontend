<template>
  <v-container v-if="useCart().prices && total" class="my-0 py-0 ml-2" fluid>
    <v-row justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0 align-self-center" cols="4">
        {{ $t("cart.billingStrategies.register.cashGivenLabel") }}
      </v-col>
      <v-col class="px-0 mx-0" cols="8">
        <v-container v-if="total" class="ma-0 pa-0" fluid>
          <v-row justify="space-around" class="ma-0 pa-0">
            <v-col class="pa-0 ma-0" cols="12" xl="8">
              <v-btn-toggle
                v-model="given"
                divided
                variant="outlined"
                class="h-full w-100"
                @update:model-value="
                  ($event: number) => {
                    givenText = moneyValueToHumanReadableString($event);
                    if (Number.isNaN(given - total)) returned = -total;
                    else {
                      returned = given - total;
                    }
                  }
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
                v-model="given"
                :minimum="total"
                @update:model-value="
                  returned = (given ?? 0) - total;
                  console.log(returned);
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
        {{ moneyValueToString((given ?? 0) - total) }}
      </v-col>
    </v-row>
    <v-row v-if="given" justify="space-around" class="ma-0 pa-0">
      <v-col class="px-0 mx-0 align-self-center" cols="4">
        {{ $t("cart.billingStrategies.register.changeGivenLabel") }}
      </v-col>
      <v-col class="px-0 mx-0" cols="8">
        <MoneyInput
          v-model="returned"
          class="h-full w-100 float-right"
          :maximum="(given ?? 0) - total"
          :minimum="0"
          @update:model-value="
            emit('update:donation', (given ?? 0) - total - (returned ?? 0))
          "
        />
      </v-col>
    </v-row>
    <v-row
      v-if="returned !== undefined && returned != given - total"
      justify="space-around"
      class="ma-0 pa-0"
    >
      <v-col class="px-0 mx-0 align-self-center" cols="4">
        {{ $t("cart.donationLabel") }}
      </v-col>
      <v-col class="px-0 mx-0 text-right" cols="8">
        {{ moneyValueToString((given ?? 0) - total - returned) }}
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { useCart } from "@/stores/cart";
import {
  moneyValueCeil,
  moneyValueToHumanReadableString,
  moneyValueToString,
} from "@/utils/DataParsingService";
import type { Ref } from "vue";
import { ref, watch } from "vue";
import MoneyInput from "../form/MoneyForm.vue";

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
    given.value = props.total;
    returned.value = 0;
  },
);

const givenText: Ref<string | undefined> = ref(
  moneyValueToHumanReadableString(props.total),
);
const given: Ref<number> = ref(props.total);
const returned: Ref<number> = ref(0);
</script>
