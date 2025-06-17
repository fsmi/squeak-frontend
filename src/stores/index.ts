import { useAuth } from "@/stores/auth";
import { useCart } from "@/stores/cart";
import { useOwnTransactions } from "@/stores/ownTransactions";
import { usePreferences } from "@/stores/preferences";
import { useAccounting } from "./accounting";

export const useStores = () => ({
  $auth: useAuth(),
  $accounting: useAccounting(),
  $cart: useCart(),
  $preferences: usePreferences(),
  $transactions: useOwnTransactions(),
});
