import type { AccountingPosition, Printer } from "@/model/generated/graphql";
import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";
import { usePreferences } from "@/stores/preferences";
import { useTransactions } from "@/stores/transactions";
import { useLocalStorage } from "@vueuse/core";
import { defineStore } from "pinia";

export const useAccounting = defineStore({
  id: "accounting",
  state: () =>
    useLocalStorage<{
      printer: Printer["id"] | undefined;
      accountingPosition: AccountingPosition["id"] | undefined;
    }>("accounting", {
      printer: undefined,
      accountingPosition: undefined,
    }),
});

export const useStores = () => ({
  $auth: useAuth(),
  $accounting: useAccounting(),
  $cart: useCart(),
  $preferences: usePreferences(),
  $transactions: useTransactions(),
});
