"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

type CartItem = {
  slug: string;
  title: string;
  code: string;
  price: number;
  qty: number;
};

type CartContextType = {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (slug: string) => void;
  clear: () => void;
  total: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("cart");
      if (saved) {
        const parsed: CartItem[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(parsed.map(p => ({ ...p, qty: 1 }))); // normalize
        }
      }
    } catch (e) {
      console.error("Failed to load cart", e);
    }
  }, []);

  const saveCart = (newItems: CartItem[]) => {
    setItems(newItems);
    localStorage.setItem("cart", JSON.stringify(newItems));
  };

  // Add item to cart - if item with same slug exists, replace it; otherwise add new item
  const add = useCallback((item: CartItem) => {
    setItems(prev => {
      // Remove any existing item with the same slug
      const filtered = prev.filter(p => p.slug !== item.slug);
      // Add the new item
      const newItems = [...filtered, { ...item, qty: 1 }];
      localStorage.setItem("cart", JSON.stringify(newItems));
      return newItems;
    });
  }, []);

  

  const remove = useCallback((slug: string) => {
    setItems((prev) => {
      const newItems = prev.filter((p) => p.slug !== slug);
      localStorage.setItem("cart", JSON.stringify(newItems));
      return newItems;
    });
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    localStorage.removeItem("cart");
  }, []);

  const total = items.reduce((sum, item) => sum + (item.price * item.qty), 0);

  return (
    <CartContext.Provider value={{ items, add, remove, clear, total }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
