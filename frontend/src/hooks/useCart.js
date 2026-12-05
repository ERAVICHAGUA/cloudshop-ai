import { useEffect, useState } from "react";

function readStoredCart() {
  try {
    const savedCart = localStorage.getItem("cloudshop-cart");
    const parsed = savedCart ? JSON.parse(savedCart) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useCart(openOnLoad = false) {
  const [cart, setCart] = useState(readStoredCart);
  const [showCart, setShowCart] = useState(openOnLoad);

  useEffect(() => {
    localStorage.setItem("cloudshop-cart", JSON.stringify(cart));
  }, [cart]);

  function addToCart(product) {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, item.stock) }
            : item
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });
  }

  function removeFromCart(id) {
    setCart((current) => current.filter((item) => item.id !== id));
  }

  function removePurchasedItems(items) {
    const quantities = new Map(items.map(({ product_id, quantity }) => [product_id, quantity]));
    setCart((current) => current
      .map((item) => ({ ...item, quantity: item.quantity - (quantities.get(item.id) ?? 0) }))
      .filter((item) => item.quantity > 0));
  }

  function updateQuantity(id, change) {
    setCart((current) =>
      current
        .map((item) => {
          if (item.id !== id) return item;

          const quantity = Math.max(
            0,
            Math.min(item.quantity + change, Number(item.stock))
          );

          return { ...item, quantity };
        })
        .filter((item) => item.quantity > 0)
    );
  }

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const cartTotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  return {
    cart,
    showCart,
    setShowCart,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    updateQuantity,
    removePurchasedItems,
  };
}
