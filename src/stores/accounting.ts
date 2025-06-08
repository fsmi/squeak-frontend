import { graphql } from "@/model/generated";
import type {
  AccountingPosition,
  PaymentMethod,
  Printer,
} from "@/model/generated/graphql";
import { useQuery } from "@/utils/Apollo";
import type { DeepPick } from "@/utils/DeepPick";
import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";
import { ref } from "vue";
import { useAuth } from "./auth";
import { useCatchError } from "@/utils/ResultWrapper";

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
      }
    }
  `),
);

export interface AccountingPrinterPosition {
  printer: Pick<Printer, "id" | "name">;
  accounting: Pick<AccountingPosition, "id" | "name">;
}

export const useAccounting = defineStore({
  id: "accounting",
  state: () => {
    const accountingPositions = ref<Pick<AccountingPosition, "id" | "name">[]>(
      [],
    );
    accountingQuery.onResult(
      (result) => {
        useCatchError(result, (result) => {
          if (result.accountingPositions) {
            accountingPositions.value = [...(result.accountingPositions ?? [])]
          }
        })
      },
    );

    const printers = ref<
      DeepPick<Printer, "id" | "name" | "accountingPositions.id">[]
    >([]);
    printerQuery.onResult(
      (result) => {
        useCatchError(result, (result) => {
          if (result.config) {
            printers.value = [...(result.config.printers ?? [])]
          }
        })
      }
    );

    const paymentMethods = ref<PaymentMethod[]>([]);
    paymentMethodQuery.onResult(
      (result) => {
        useCatchError(result, (result) => {
          if (result.paymentMethods) {
            paymentMethods.value = [...(result.paymentMethods ?? [])]
          }
        })
      },
    );

    const defaultPaymentMethod = ref<PaymentMethod | null | undefined>(
      undefined,
    );
    defaultPaymentMethodQuery.onResult(
      (result) => {
        useCatchError(result, (result) => {
          if (result.defaultPaymentMethod) {
            defaultPaymentMethod.value = result.defaultPaymentMethod
          }
        })
      },
    );

    accountingQuery.start();
    printerQuery.start();
    defaultPaymentMethodQuery.start();
    paymentMethodQuery.start();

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
      selected: useLocalStorage(
        "accounting",
        undefined as AccountingPrinterPosition | undefined,
        {
          // Not specyfing this default serializer will cause the object to be serealized to [object Object]
          serializer: {
            read: (v) => (v ? JSON.parse(v) : null),
            write: (v) => JSON.stringify(v),
          },
        },
      ),
    };
  },
  getters: {
    accountingByID: ({ accounting }) =>
      Object.fromEntries(accounting.map((pos) => [pos.id, pos])),
    printerByID: ({ printers }) =>
      Object.fromEntries(printers.map((printer) => [printer.id, printer])),
    accountingPrinterMappings(): AccountingPrinterPosition[] {
      return this.printers.flatMap((printer) =>
        printer.accountingPositions.map(({ id }) => {
          return {
            printer: printer,
            accounting: this.accountingByID[id],
          };
        }),
      );
    },
  },
});
