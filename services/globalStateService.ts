import { Cart } from "~/models/Cart";
import { useState } from "#app";

export const useCart = () => Cart.instance();
