"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

export type CartItem = {
  vendorSlug: string;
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

  useEffect(() => {
    try {
      const saved = localStorage.getItem("cart");
      if (saved) {
        const parsed: CartItem[] = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed.filter(p => typeof p.vendorSlug === "string" && p.vendorSlug.length > 0).map(p => ({ ...p, qty: 1 })));
        }
      }
    } catch (e) {
      console.error("Failed to load cart", e);
    }
  }, []);

  const add = useCallback((item: CartItem) => {
    setItems(prev => {
      const filtered = prev.filter(
        p => !(p.vendorSlug === item.vendorSlug && p.slug === item.slug)
      );
      const next = [...filtered, { ...item, qty: 1 }];
      localStorage.setItem("cart", JSON.stringify(next));
      return next;
    });
  }, []);

  const remove = useCallback((slug: string) => {
    setItems(prev => {
      const next = prev.filter(p => p.slug !== slug);
      localStorage.setItem("cart", JSON.stringify(next));
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    localStorage.removeItem("cart");
  }, []);

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <CartContext.Provider value={{ items, add, remove, clear, total }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}