"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartItem = {
  slug: string;
  vendorSlug?: string;
  title: string;
  code: string;
  price: number;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  total: number;
  error: string | null;
  add: (item: CartItem) => void;
  setQuantity: (slug: string, quantity: number, vendorSlug?: string) => void;
  remove: (slug: string, vendorSlug?: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "examspilot_cart_v1";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!Array.isArray(parsed)) {
          throw new Error("Saved cart data is not a list.");
        }
        setItems(parsed.filter(isCartItem));
      }
    } catch (loadError) {
      console.error("Could not restore the saved cart.", loadError);
      setError("Your saved cart could not be restored. Add your exams again.");
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      if (items.length === 0) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      }
    } catch (saveError) {
      console.error("Could not save the cart.", saveError);
      setError("Your cart could not be saved in this browser.");
    }
  }, [items, ready]);

  const add = useCallback((item: CartItem) => {
    setItems((current) => {
      const existing = current.find((entry) => isSameProduct(entry, item));
      if (existing) {
        return current.map((entry) =>
          isSameProduct(entry, item)
            ? { ...entry, qty: Math.min(entry.qty + item.qty, 99) }
            : entry,
        );
      }
      return [...current, { ...item, qty: Math.min(item.qty, 99) }];
    });
  }, []);

  const setQuantity = useCallback((slug: string, quantity: number, vendorSlug?: string) => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return;
    setItems((current) =>
      current.map((item) =>
        isSameProduct(item, { slug, vendorSlug })
          ? { ...item, qty: quantity }
          : item,
      ),
    );
  }, []);

  const remove = useCallback((slug: string, vendorSlug?: string) => {
    setItems((current) =>
      current.filter((item) => !isSameProduct(item, { slug, vendorSlug })),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items],
  );

  const value = useMemo(
    () => ({ items, total, error, add, setQuantity, remove, clear }),
    [items, total, error, add, setQuantity, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider.");
  }
  return context;
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.slug === "string" &&
    (item.vendorSlug === undefined || typeof item.vendorSlug === "string") &&
    typeof item.title === "string" &&
    typeof item.code === "string" &&
    typeof item.price === "number" &&
    Number.isFinite(item.price) &&
    typeof item.qty === "number" &&
    Number.isInteger(item.qty) &&
    item.qty >= 1 &&
    item.qty <= 99
  );
}

function isSameProduct(
  first: Pick<CartItem, "slug" | "vendorSlug">,
  second: Pick<CartItem, "slug" | "vendorSlug">,
): boolean {
  return (
    first.slug.toLowerCase() === second.slug.toLowerCase() &&
    first.vendorSlug?.toLowerCase() === second.vendorSlug?.toLowerCase()
  );
}
