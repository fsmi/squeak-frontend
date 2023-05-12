import { Ref } from "nuxt/dist/app/compat/capi";
import { StoredObservable } from "~/composables/Observer";

const ACCOUNTING_KEY = "accounting_selection";

type Printer = string;
type AccountingPosition = string;

interface AccountingSelection {
  printer: Printer;
  accountingPosition: AccountingPosition;
}

class Accounting extends StoredObservable<Ref<AccountingSelection>> {
  static #instance: Accounting;

  private static default(): AccountingSelection {
    return {
      printer: "",
      accountingPosition: "",
    };
  }

  public static instance(): Accounting {
    return Accounting.#instance || new Accounting();
  }

  private constructor() {
    super(
      ACCOUNTING_KEY,
      ref(Accounting.default()),
      () => window?.localStorage,
      (loadedValue) => ref(loadedValue),
      (v) => v.value
    );

    Accounting.#instance = this;
  }

  public getPrinter(): Printer {
    return super.get().value.printer;
  }

  public setPrinter(printer: string) {
    if (printer != super.get().value.printer) {
      super.update((data) => {
        data.value.printer = printer;
        data.value.accountingPosition = "";
        return data;
      });
    }
  }

  public setAccountingPosition(accountingPosition: string) {
    super.update((data) => {
      data.value.accountingPosition = accountingPosition;
      return data;
    });
  }

  public getAccountingPosition() {
    return super.get().value.accountingPosition;
  }

  public clearSelection() {
    super.update((data) => {
      data.value.accountingPosition = "";
      data.value.printer = "";
      return data;
    });
  }
}

export default defineNuxtPlugin(() => {
  return {
    provide: {
      useAccounting: Accounting.instance(),
    },
  };
});
