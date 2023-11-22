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
          <v-row
            v-if="total"
            class="h-full"
          >
            <v-btn-toggle
              v-model="given"
              divided
              variant="outlined"
              class="h-full w-50"
              @update:model-value="givenText = ($event / 100000).toFixed(2)"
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
              v-model="givenText"
              type="number"
              step="0.1"
              hide-spin-buttons
              density="comfortable"
              suffix="€"
              hide-details
              @update:model-value="given = Number($event) * 100000"
              @update:focused="($event) => {
                if (!$event) {
                  givenText = ((given ?? total) / 100000).toFixed(2)
                }
              }"
              class="h-full"
            />
          </v-row>
        </td>
      </tr>
      <tr v-if="$hasPermission(Permission.PrintDocuments) && $useCart.prices.value && given">
        <td>{{ $t("cart.billingStrategies.register.changeLabel") }}</td>
        <td class="text-right">{{ moneyValueToString(given - total) }}</td>
      </tr>
      <tr v-if="$hasPermission(Permission.PrintDocuments) && $useCart.prices.value && given">
        <td>{{ $t("cart.billingStrategies.register.changeGivenLabel") }}</td>
        <td>
          <v-text-field
            v-model="returnedText"
            type="number"
            step="0.1"
            hide-spin-buttons
            density="comfortable"
            suffix="€"
            hide-details
            @update:model-value="returned = Number($event) * 100000; emit('update:donation', given!! - total - returned)"
            @update:focused="($event) => {
              if (!$event) {
                returnedText = ((returned ?? (given!! - total)) / 100000).toFixed(2)
              }
            }"
            class="h-full w-50 float-right"
          />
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

const givenText: Ref<string | undefined> = ref(((props.total) / 100000).toFixed(2));
const given: Ref<number | undefined> = ref(undefined);
const returned: Ref<number | undefined> = ref(undefined);
const returnedText: Ref<string | undefined> = ref(undefined);
watch(given, (value) => {
  if (value) {
    returnedText.value = (((value - props.total)) / 100000).toFixed(2)
  }
})

</script>