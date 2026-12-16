<template>
  <v-card class="pa-2" elevation="0">
    <v-card-title class="d-flex justify-space-between">
      <span class="text-wrap font-weight-bold" style="align-self: end">
        {{ $t("cart.billingLabel") }}
      </span>
    </v-card-title>

    <BillingStrategy
      v-if="prices"
      :donation="donation"
      :total="prices.totalWithoutDonation"
      :exams="prices.exams"
      :deposits="prices.deposits"
      :protocol-payouts="prices.payoutDeposit"
      :reward="prices.payoutReward"
      :num-pages="numPages"
      @update:donation="
        donation = $event;
        $cart.setDonation($event);
      "
    />
    <v-alert
      v-if="donation && prices && donation > highDonationLimit"
      variant="tonal"
      type="warning"
      :text="
        $t('cart.donationHighWarning', {
          donation: moneyValueToString(donation),
        })
      "
    />

    <v-item-group class="mt-2">
      <v-container>
        <v-row v-if="$auth[Permission.PrintDocuments]">
          <v-col>
            <Accounting
              v-if="$preferences.get('cart.forceSelection', true)"
              sync
              select-payment-method
              select-printer
              force-selection
            />
            <Accounting v-else sync select-payment-method select-printer />
          </v-col>
        </v-row>
        <v-row
          v-if="
            $auth[Permission.PrintDocuments] || $auth[Permission.CreateOrders]
          "
          class="ga-0 flex-wrap align-content-start"
        >
          <v-col>
            <v-text-field
              v-model="tagString"
              min-width="10rem"
              :label="$t('cart.tagInputLabel')"
              variant="outlined"
              density="compact"
              counter
              maxlength="255"
            ></v-text-field>
          </v-col>
          <v-col cols="auto">
            <v-btn-group
              v-if="$auth[Permission.PrintDocuments]"
              density="comfortable"
            >
              <v-btn
                :disabled="
                  !$cart.checkoutProcessAllowed ||
                  !useAccounting().accountingValid ||
                  !cartPrintButtonEnabled
                "
                :loading="$cart.isPrinting"
                :prepend-icon="mdiPrinter"
                color="primary"
                @click="() => printCart()"
              >
                {{ actionButtonLabel }}
              </v-btn>
              <v-btn
                v-if="$auth[Permission.CreateOrders]"
                :loading="$cart.isSaving"
                :prepend-icon="mdiFloppy"
                :disabled="$cart.isEmpty"
                color="primary"
                @click="async () => await saveCart()"
              >
                {{ $t("cart.saveButton") }}
              </v-btn>
            </v-btn-group>
            <v-btn
              v-else-if="$auth[Permission.CreateOrders]"
              :loading="$cart.isSaving"
              :prepend-icon="mdiFloppy"
              class="text-on-primary text-none"
              base-color="primary"
              :disabled="$cart.isEmpty || tagString.trim() === ''"
              @click="async () => await saveCart()"
            >
              {{ $t("cart.saveButton") }}
            </v-btn>
          </v-col>
        </v-row>
      </v-container>
    </v-item-group>
  </v-card>
</template>
<script setup lang="ts">
import { mdiFloppy, mdiPrinter } from "@mdi/js";
import { useAuth } from "@/stores/auth.js";
import { usePreferences } from "@/stores/preferences.js";
import { computed, defineAsyncComponent, ref, type Ref } from "vue";
import { useI18n } from "vue-i18n";
import { useAccounting } from "@/stores/accounting.js";
import { Permission, type PaymentMethod } from "@/model/generated/graphql.js";
import { moneyValueToString } from "@/utils/DataParsingService.js";
import { highDonationLimit } from "@/config/constants.js";
import Accounting from "../accounting/Accounting.vue";
import { computedAsync } from "@vueuse/core";
import BillingStrategy from "./BillingStrategy.vue";
import { useCart } from "@/stores/cart/index.js";
import { storeToRefs } from "pinia";
import { useDialog } from "@/stores/dialog.js";
import type { PrintDocumentsMutationErrors } from "@/stores/cart/printCartMutation.js";

const $cart = useCart();
const numPages = storeToRefs($cart).numPages;
const $auth = useAuth();
const { t: $t } = useI18n();
const $preferences = usePreferences();
const actionButtonLabel = computed(() => {
  if ($cart.checkoutProcess === "DepositReturn") {
    return $t("cart.checkoutProcess.returnDeposit");
  } else if ($cart.checkoutProcess === "Donation") {
    return $t("cart.checkoutProcess.donation");
  } else if ($cart.checkoutProcess === "MixedNoPrint") {
    return $t("cart.checkoutProcess.donation");
  } else if ($cart.checkoutProcess === "PayoutReward") {
    return $t("cart.checkoutProcess.payoutReward");
  } else if ($cart.checkoutProcess === "CreateDeposit") {
    return $t("cart.checkoutProcess.createDeposit");
  } else {
    return $t("cart.printButton");
  }
});
const cartPrintButtonEnabled = computed(() => {
  if ($cart.checkoutProcess === "Donation" && $cart.cart.donation > 0) {
    return true;
  }
  if (
    $cart.checkoutProcess === "DepositReturn" ||
    $cart.checkoutProcess === "PayoutReward"
  ) {
    return true;
  }
  if ($cart.checkoutProcess === "CreateDeposit") {
    return tagString.value.trim() !== "";
  }
  if (
    $cart.checkoutProcess === "MixedNoPrint" ||
    $cart.checkoutProcess === "Print"
  ) {
    return !$cart.isEmpty && tagString.value.trim() !== "";
  }
  return false;
});
const tagString = computed({
  get() {
    return $cart.cart.tag;
  },
  set(value: string) {
    $cart.cart.tag = value;
  },
});
const donation: Ref<number> = ref(0);

const prices = computedAsync(() => $cart.prices);

const printJobErrorHandlerProducer = (
  other?: (error: PrintDocumentsMutationErrors) => void,
) => {
  return (error: PrintDocumentsMutationErrors) => {
    if (
      "__typename" in error &&
      error.__typename === "TransactionAbortedError"
    ) {
      const closeDialogAction = ref(() => {});
      const primaryAction = ref(() => {});
      const paymentMethodSupplier = ref<() => PaymentMethod["id"]>();
      closeDialogAction.value = useDialog().show({
        title: $t("cart.print.abortedErrorDialog.title"),
        width: { max: "800px" },
        callbackFn: () => {},
        confirmLabel: $t("cart.print.abortedErrorDialog.confirmLabel"),
        confirmEnabled: () => {
          if (paymentMethodSupplier.value) {
            return !!paymentMethodSupplier.value();
          } else {
            return false;
          }
        },
        forceUsage: true,
        content: {
          component: defineAsyncComponent(
            () => import("@/components/cart/PrintAbortedDialog.vue"),
          ),
          props: {
            paymentMethodSupplier: (paymentMethod: () => PaymentMethod["id"]) =>
              (paymentMethodSupplier.value = paymentMethod),
            onFinish: () => closeDialogAction.value,
            onPrimaryAction: (action: () => void) =>
              (primaryAction.value = action),
          },
        },
      });
      // do something
    } else if (other) {
      other(error);
    }
  };
};

// TODO: fix async job, then activate
const job = ref(false);

const printCart = async () => {
  if (useAccounting().selected.paymentMethod?.failureProne) {
    const loading = ref(true);
    const errors = ref<PrintDocumentsMutationErrors[]>([]);
    const closeDialogAction = ref(() => {});
    closeDialogAction.value = useDialog().show({
      title: $t("cart.print.paymentProcessing.title"),
      callbackFn: () => {},
      confirmLabel: $t("cart.print.paymentProcessing.confirmLabel"),
      confirmEnabled: () => !loading.value,
      forceUsage: true,
      content: {
        component: defineAsyncComponent(
          () => import("@/components/cart/CartPaymentLoading.vue"),
        ),
        props: {
          loading,
          errors,
          finished: () => closeDialogAction.value(),
        },
      },
    });
    $cart
      .printCart(
        tagString.value,
        printJobErrorHandlerProducer((error) => errors.value.push(error)),
        job.value,
      )
      .finally(() => {
        loading.value = false;
        if ($preferences["cart.billing.clearAfterFinished.value"]) {
          $cart.clear();
        }
      });
  } else {
    $cart
      .printCart(tagString.value, printJobErrorHandlerProducer(), job.value)
      .then(() => {
        if ($preferences["cart.billing.clearAfterFinished.value"]) {
          $cart.clear();
        }
      });
  }
};

const saveCart = async () => {
  await $cart.saveCart(tagString.value);
  $cart.clear();
};
</script>
