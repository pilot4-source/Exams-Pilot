"use client";

import { createContext, useContext, useState } from "react";

type Item = { slug: string; title: string; code: string; price: number; qty: number };

type CartCtx = {
  items: Item[];
  add: (item: Item) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx>({
  items: [],
  add: () => {},
  remove: () => {},
  clear: () => {},
});

// TEMPORARY stub: sirf local test ke liye. Asli CartProvider mil jaye to isay replace kar dein.
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const add = (item: Item) =>
    setItems((p) => (p.some((i) => i.slug === item.slug) ? p : [...p, item]));
  const remove = (slug: string) => setItems((p) => p.filter((i) => i.slug !== slug));
  const clear = () => setItems([]);
  return <Ctx.Provider value={{ items, add, remove, clear }}>{children}</Ctx.Provider>;
}

export const useCart = () => useContext(Ctx);
