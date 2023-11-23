<template>
  <v-table
    v-if="$useCart.prices.value !== null"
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
              emit('update:donation', toMoneyValue(Number($event))[0])
            "
          />
        </td>
      </tr>
    </tbody>
  </v-table>
</template>

<script setup lang="ts">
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

const donationText: Ref<string | undefined> = ref("0.00");
</script>
