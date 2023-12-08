import { ref, type Ref } from "vue";
import { StoredObservable } from "~/composables/Observer";
import { isObject } from "~/utils/DataParsingService";

const ACCOUNTING_KEY = "accounting_selection";

type Printer = string;
type AccountingPosition = string;

interface AccountingSelection {
  printer?: Printer;
  accountingPosition?: AccountingPosition;
}

class Accounting extends StoredObservable<Ref<AccountingSelection>> {
  static #instance: Accounting;

  private static default(): AccountingSelection {
    return {
      printer: undefined,
      accountingPosition: undefined,
    };
  }

  public static instance(): Accounting {
    return Accounting.#instance || new Accounting();
  }

  private static verifyAndLoadFromJson(value: unknown): AccountingSelection {
    const accountingDefault = Accounting.default();
    if (!isObject(value)) return Accounting.default();
    return {
      printer:
        "printer" in value && typeof value.printer === "string"
          ? value.printer
          : accountingDefault.printer,
      accountingPosition:
        "accountingPosition" in value &&
        typeof value.accountingPosition === "string"
          ? value.accountingPosition
          : accountingDefault.accountingPosition,
    };
  }

  private constructor() {
    super(
      ACCOUNTING_KEY,
      ref(Accounting.default()),
      () => window?.localStorage,
      (value) => ref(Accounting.verifyAndLoadFromJson(value)),
      (v) => v.value,
    );

    Accounting.#instance = this;
  }

  public getPrinter(): Printer | undefined {
    return super.get().value.printer;
  }

  public setPrinter(printer: Printer) {
    if (printer != super.get().value.printer) {
      super.update((data) => {
        data.value.printer = printer;
        data.value.accountingPosition = undefined;
        return data;
      });
    }
  }

  public setAccountingPosition(accountingPosition: AccountingPosition) {
    super.update((data) => {
      data.value.accountingPosition = accountingPosition;
      return data;
    });
  }

  public getAccountingPosition(): AccountingPosition | undefined {
    return super.get().value.accountingPosition;
  }

  public clearSelection() {
    super.update((data) => {
      data.value.accountingPosition = undefined;
      data.value.printer = undefined;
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
