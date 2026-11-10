import { graphql } from "@/model/generated";
import type {
  AccountingPosition,
  PaymentMethod,
  Printer,
} from "@/model/generated/graphql";
import { useQuery } from "@/utils/Apollo";
import type { DeepPick } from "@/utils/DeepPick";
import { useQueryResult } from "@/utils/ResultWrapper";
import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import { ref } from "vue";
import { useAuth } from "./auth";

const TAG = "AccountingStore";

const accountingQuery = useQuery(
  graphql(`
    query accountingPositions {
      accountingPositions {
        id
        name
      }
    }
  `),
);

const printerQuery = useQuery(
  graphql(`
    query printersAndAccoutingPositions {
      config {
        printers {
          id
          name
          accountingPositions {
            id
          }
        }
      }
    }
  `),
);

const paymentMethodQuery = useQuery(
  graphql(`
    query paymentMethod {
      paymentMethods {
        id
        name
        canPayout
        failureProne
      }
    }
  `),
);

const defaultPaymentMethodQuery = useQuery(
  graphql(`
    query defaultPaymentMethod {
      defaultPaymentMethod {
        id
        name
        canPayout
        failureProne
      }
    }
  `),
);

const defaultAccountingPositionQuery = useQuery(
  graphql(`
    query defaultAccountingPosition {
      defaultAccountingPosition {
        id
        name
      }
    }
  `),
);

export type AccountingPrinterPosition = {
  printer: Pick<Printer, "id" | "name">;
  accounting: Pick<AccountingPosition, "id" | "name">;
  paymentMethod: Pick<
    PaymentMethod,
    "id" | "name" | "canPayout" | "failureProne"
  >;
};

export const useAccounting = defineStore({
  id: "accounting",
  state: () => {
    const selected = useLocalStorage<Partial<AccountingPrinterPosition>>(
      "accounting",
      {} as Partial<AccountingPrinterPosition>,
      {
        // Not specyfing this default serializer will cause the object to be serealized to [object Object]
        serializer: {
          read: (v) => (v ? JSON.parse(v) : null),
          write: (v) => JSON.stringify(v),
        },
      },
    );

    const accountingPositions = ref<Pick<AccountingPosition, "id" | "name">[]>(
      [],
    );
    useQueryResult(accountingQuery, (result) => {
      debug(TAG, "Successfully fetched accounting positions", result);
      accountingPositions.value = [...(result.accountingPositions ?? [])];
    });

    const printers = ref<
      DeepPick<Printer, "id" | "name" | "accountingPositions.id">[]
    >([]);
    useQueryResult(printerQuery, (result) => {
      debug(TAG, "Successfully fetched printers", result);
      printers.value = [...(result.config.printers ?? [])];
    });

    const paymentMethods = ref<PaymentMethod[]>([]);
    useQueryResult(paymentMethodQuery, (result) => {
      debug(TAG, "Successfully fetched payment methods", result);
      paymentMethods.value = [...(result.paymentMethods ?? [])];
    });

    const defaultPaymentMethod = ref<PaymentMethod | undefined>(undefined);
    useQueryResult(defaultPaymentMethodQuery, (result) => {
      if (result.defaultPaymentMethod) {
        debug(TAG, "Successfully fetched default payment method", result);
        defaultPaymentMethod.value = result.defaultPaymentMethod;
        if (selected.value.paymentMethod === undefined) {
          selected.value.paymentMethod = result.defaultPaymentMethod!;
        }
      } else {
        debug(TAG, "Did not receive any default payment method", result);
      }
    });

    const defaultAccountingPosition = ref<
      Pick<AccountingPosition, "id" | "name"> | undefined
    >(undefined);
    useQueryResult(defaultAccountingPositionQuery, (result) => {
      if (result.defaultAccountingPosition) {
        debug(TAG, "Successfully fetched default accounting position", result);
        defaultAccountingPosition.value = result.defaultAccountingPosition;
        if (
          selected.value.accounting === undefined &&
          result.defaultAccountingPosition === undefined
        ) {
          selected.value.accounting = result.defaultAccountingPosition!;
        }
      } else {
        debug(TAG, "Did not receive any default accounting position", result);
      }
    });

    accountingQuery.start();
    printerQuery.start();
    defaultPaymentMethodQuery.start();
    paymentMethodQuery.start();
    defaultAccountingPositionQuery.start();

    useAuth().$subscribe(() => {
      accountingQuery.refetch();
      printerQuery.refetch();
      defaultPaymentMethodQuery.refetch();
      paymentMethodQuery.refetch();
    });

    return {
      accounting: accountingPositions,
      printers,
      paymentMethods,
      defaultPaymentMethod,
      selected,
      defaultAccountingPosition,
    };
  },
  actions: {
    compatiblePrinters(accountingPositionId: AccountingPosition["id"]) {
      return this.printers.filter(
        (printer) =>
          printer.accountingPositions.find(
            ({ id }) => id === accountingPositionId,
          ) !== undefined,
      );
    },
  },
  getters: {
    accountingByID: ({ accounting }) =>
      Object.fromEntries(accounting.map((pos) => [pos.id, pos])),
    printerByID: ({ printers }) =>
      Object.fromEntries(printers.map((printer) => [printer.id, printer])),
    paymentByID: ({ paymentMethods }) =>
      Object.fromEntries(
        paymentMethods.map((method) => [method.id, method.name]),
      ),
    paymentObjectByID: ({ paymentMethods }) =>
      Object.fromEntries(paymentMethods.map((method) => [method.id, method])),
    accountingValid: ({ selected }) =>
      selected.accounting !== undefined &&
      selected.paymentMethod !== undefined &&
      selected.printer !== undefined,
  },
});
