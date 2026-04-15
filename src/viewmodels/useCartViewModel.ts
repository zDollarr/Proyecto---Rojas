import { useState, useEffect } from "react";
import { useCart, CartItem } from "../context/CartContext";
import { doc, getDoc, runTransaction } from "firebase/firestore";
import { db } from "../firebaseConfig";

export const useCartViewModel = () => {
  const { cart, removeFromCart, updateQuantity, total, clearCart, refreshCart } = useCart();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [customAlert, setCustomAlert] = useState<{
    visible: boolean;
    title: string;
    message: string;
    buttons?: { text: string; onPress: () => void; style?: "cancel" | "destructive" }[];
  }>({ visible: false, title: "", message: "" });

  const closeCustomAlert = () => {
    setCustomAlert((prev) => ({ ...prev, visible: false, buttons: [] }));
  };

  const showCustomAlert = (
    title: string,
    message: string,
    buttons?: { text: string; onPress: () => void; style?: "cancel" | "destructive" }[]
  ) => {
    setCustomAlert({ visible: true, title, message, buttons });
  };

  // SINCRONIZACIÓN DE INVENTARIO
  useEffect(() => {
    const syncCartWithFirebase = async () => {
      if (cart.length === 0) return;
      setIsRefreshing(true);
      let changesDetected = false;
      const updatedCartItems: CartItem[] = [];

      try {
        for (const item of cart) {
          const productRef = doc(db, "products", item.product.id);
          const productSnap = await getDoc(productRef);

          if (productSnap.exists()) {
            const freshData = productSnap.data();
            const freshProduct = { id: productSnap.id, ...freshData } as any;
            const currentStock = (item.product as any).stock ?? 0;
            const freshStock = freshProduct.stock ?? 0;

            if (
              freshProduct.price !== item.product.price ||
              freshProduct.name !== item.product.name ||
              freshStock !== currentStock
            ) {
              changesDetected = true;
              updatedCartItems.push({
                product: freshProduct,
                quantity: item.quantity > freshStock ? freshStock : item.quantity,
              });
            } else {
              updatedCartItems.push(item);
            }
          } else {
            changesDetected = true;
          }
        }

        if (changesDetected) {
          refreshCart(updatedCartItems);
          showCustomAlert(
            "Inventario Actualizado",
            "La disponibilidad o precios de algunos productos han cambiado.",
            [{ text: "Entendido", onPress: closeCustomAlert }]
          );
        }
      } catch (error) {
        console.error("Error sincronizando carrito:", error);
      } finally {
        setIsRefreshing(false);
      }
    };

    syncCartWithFirebase();
  }, []);

  // PROCESO DE COMPRA
  const handleCheckout = async (onSuccess: () => void) => {
    if (cart.length === 0) return;
    setIsProcessing(true);

    try {
      await runTransaction(db, async (transaction) => {
        const updates: { ref: any; newStock: number }[] = [];

        for (const item of cart) {
          const productRef = doc(db, "products", item.product.id);
          const productDoc = await transaction.get(productRef);

          if (!productDoc.exists()) {
            throw new Error(`El producto "${item.product.name}" ya no existe.`);
          }

          const currentStock = productDoc.data().stock || 0;
          if (currentStock < item.quantity) {
            throw new Error(
              `No hay suficiente stock de "${item.product.name}". Disponibles: ${currentStock}`
            );
          }

          updates.push({ ref: productRef, newStock: currentStock - item.quantity });
        }

        for (const update of updates) {
          transaction.update(update.ref, { stock: update.newStock });
        }
      });

      setIsProcessing(false);
      showCustomAlert("¡Pedido Exitoso!", "Tu compra ha sido procesada.", [
        {
          text: "Genial",
          onPress: () => {
            clearCart();
            closeCustomAlert();
            onSuccess();
          },
        },
      ]);
    } catch (e: any) {
      setIsProcessing(false);
      showCustomAlert(
        "Error en la compra",
        e.message || "Ocurrió un problema al procesar el pedido.",
        [{ text: "Entendido", onPress: closeCustomAlert }]
      );
    }
  };

  return {
    cart,
    total,
    isRefreshing,
    isProcessing,
    customAlert,
    removeFromCart,
    updateQuantity,
    clearCart,
    closeCustomAlert,
    handleCheckout,
  };
};