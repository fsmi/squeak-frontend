import { useState } from "#app";
import { Cart } from "~~/models/Cart";

export const useDocumentSelection = () => Cart.instance();
