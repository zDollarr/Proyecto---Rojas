// src/utils/cartUtils.ts
import { CartItem } from "../context/CartContext";

// Calcula el total del carrito sumando precio x cantidad de cada item
export const calculateCartTotal = (cart: CartItem[]): number => {
  return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
};

// Calcula la cantidad total de productos en el carrito
export const calculateCartCount = (cart: CartItem[]): number => {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
};
