"use client";

import Link from "next/link";
import { useCart } from "@/app/cart/CartProvider";

export default function CartPage() {
  const { items, remove, total } = useCart();

  return (
    <main className="mx-auto max-w-5xl py-12 sm:py-16 lg:py-20 px-6">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr,320px] gap-8">
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-3 w-16"></th>
                <th className="p-3 text-left">Product Name</th>
                <th className="p-3">Price</th>
                <th className="p-3">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr><td colSpan={4} className="p-6 text-center text-slate-500">Your cart is empty.</td></tr>
              )}
              {items.map(it => (
                <tr key={it.slug} className="border-t">
                  <td className="p-3">
                    <button onClick={() => remove(it.slug)} className="rounded bg-rose-500 text-white px-2 py-1">×</button>
                  </td>
                  <td className="p-3">{it.code} {it.title.includes("PDF") ? it.title : `${it.title} PDF`}</td>
                  <td className="p-3 text-center">${it.price.toFixed(2)} USD</td>
                  <td className="p-3 text-center">${(it.price * it.qty).toFixed(2)} USD</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Coupon bar (non-functional placeholder like screenshot) */}
          <div className="flex gap-2 p-4 border-t">
            <input placeholder="Coupon code..." className="w-64 rounded border px-3 py-2" />
            <button className="rounded bg-slate-200 px-3">→</button>
          </div>
        </div>

        <div className="rounded-lg border p-4 h-fit">
          <h2 className="font-semibold mb-3">Cart Totals</h2>
          <div className="divide-y text-sm">
            <div className="flex justify-between py-2">
              <span>Subtotal</span>
              <span>${total.toFixed(2)} USD</span>
            </div>
            <div className="flex justify-between py-2 font-semibold">
              <span>Order Total</span>
              <span>${total.toFixed(2)} USD</span>
            </div>
          </div>

          <Link prefetch={true} href="/checkout" // you can keep the same page or implement a separate checkout route
            className="mt-4 block rounded bg-[#65be08] text-center text-white font-semibold py-2"
          >
            Checkout
          </Link>
        </div>
      </div>
    </main>
  );
}
