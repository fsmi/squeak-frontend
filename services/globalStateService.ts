import { Cart } from "~/models/Cart";
import { useState } from "#app";

export const useDocumentSelection = () => Cart.instance();

export const useDepositSelection = () =>
  useState<string[]>("uploadSelection", () => []);
