import { defineStore } from "pinia";
import { Cart } from "./utils/cart/cart";
import { Accounting } from "@/utils/Accounting";


export const useCartStore = defineStore({
  id: 'cart',
  state: () => ({
      cart: new Cart(),
      accounting: Accounting.instance(),
      transactions: undefined
  })
})