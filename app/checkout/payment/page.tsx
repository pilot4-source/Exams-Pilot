"use client";

import { useEffect, useMemo, useState } from "react";
import { CreditCard, ShieldCheck, ShoppingCart, Tag } from "lucide-react";
import { useCart } from "@/app/cart/CartProvider";
import { PayPalScriptProvider, PayPalButtons, FUNDING } from "@paypal/react-paypal-js";

type CartItem = {
  vendorSlug: string;
  slug: string;
  title: string;
  price: number;
  qty?: number;
  code?: string;
};

const TOTALS_KEY = "checkout_totals";

const fmtMoney = (n: number) => `$${n.toFixed(2)} USD`;

const enableStripe = process.env.NEXT_PUBLIC_ENABLE_STRIPE === "true";
const enablePayPal = !!process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID && process.env.NEXT_PUBLIC_ENABLE_PAYPAL !== "false";

export default function CheckoutPaymentPage() {
  const { items, total: ctxTotal } = useCart();

  const [mounted, setMounted] = useState(false);

  const [sessionEmail, setSessionEmail] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);

    try {
      const session = JSON.parse(
        localStorage.getItem("auth_session") || "null"
      );
      setSessionEmail(session?.email ?? null);
    } catch {
      setSessionEmail(null);
    }
  }, []);
  const uniqueItems = useMemo<CartItem[]>(() => {
    const map = new Map<string, CartItem>();

    for (const item of items as CartItem[]) {
      map.set(`${item.vendorSlug}|${item.slug}`, { ...item, qty: 1 });
    }

    return Array.from(map.values());
  }, [items]);

  const computedTotal = useMemo(
    () =>
      uniqueItems.reduce(
        (sum, item) =>
          sum + Number(item.price ?? 0) * Number(item.qty ?? 1),
        0
      ),
    [uniqueItems]
  );

  const cartTotal = typeof ctxTotal === "number" ? ctxTotal : computedTotal;

  const { subtotal, discount, orderTotal, coupon } = useMemo(() => {
    if (typeof window === "undefined") {
      return {
        subtotal: cartTotal,
        discount: 0,
        orderTotal: cartTotal,
        coupon: null as string | null,
      };
    }

    try {
      const raw = localStorage.getItem(TOTALS_KEY);

      if (!raw) {
        return {
          subtotal: cartTotal,
          discount: 0,
          orderTotal: cartTotal,
          coupon: null as string | null,
        };
      }

      const saved = JSON.parse(raw) as {
        subtotal?: number;
        discount?: number;
        total?: number;
        coupon?: string | null;
      };

      return {
        subtotal: saved.subtotal ?? cartTotal,
        discount: saved.discount ?? 0,
        orderTotal: saved.total ?? cartTotal,
        coupon: saved.coupon ?? null,
      };
    } catch {
      return {
        subtotal: cartTotal,
        discount: 0,
        orderTotal: cartTotal,
        coupon: null as string | null,
      };
    }
  }, [cartTotal]);

  const nothingEnabled = !enableStripe && !enablePayPal;

  if (!mounted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="font-semibold text-slate-700">
            Loading your order and payment options...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-slate-50">
      <section className="relative w-full overflow-hidden py-10 sm:py-12 lg:py-16">
        {/* Background Glow */}
        
        

        {/* Same alignment as navbar */}
        <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          {/* Header */}
          <header className="mb-8 rounded-[28px] border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-md sm:p-6 lg:p-7">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />
                <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13] sm:text-sm">
                  Secure Payment
                </span>
              </div>

              <h1 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950 ">
                Complete Your{" "}
                <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
                  Payment
                </span>
              </h1>

          
            </div>
          </header>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start xl:gap-8">
            {/* Left Order Summary */}
            <aside className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6 lg:sticky lg:top-24">
              <div className="mb-5">
                <div className="mb-3 inline-flex items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                  <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />
                  <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                    Order
                  </span>
                </div>

                <h2 className="text-2xl font-extrabold text-slate-950">
                  Payment Summary
                </h2>

                <p className="mt-2 text-sm font-medium leading-6 text-slate-500">
                  Your discount and final total are calculated from checkout.
                </p>
              </div>

              {/* Items Count */}
              <div className="mb-5 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                  <ShoppingCart className="h-4 w-4 text-[#229d13]" />
                  Items
                </div>

                <span className="rounded-full bg-[#65be08]/10 px-3 py-1 text-xs font-extrabold text-[#229d13]">
                  {uniqueItems.length}
                </span>
              </div>

              {/* Totals */}
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                

                {discount > 0 && (
                  <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
                    <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
                      <Tag className="h-4 w-4 text-[#229d13]" />
                      Discount{coupon ? ` (${coupon})` : ""}
                    </span>

                    <span className="text-sm font-bold text-green-700">
                      âˆ’{fmtMoney(discount)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between  px-4 py-4">
                  <span className="text-sm font-extrabold text-slate-950">
                    Order Total
                  </span>
                  <span className="text-xl font-extrabold text-slate-950">
                    {fmtMoney(orderTotal)}
                  </span>
                </div>
              </div>

              {!enableStripe && (
                <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold leading-6 text-amber-700">
                  Stripe payments are temporarily disabled while we upgrade our
                  systems.
                </div>
              )}

              <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#65be08]/10 px-4 py-3 text-xs font-semibold leading-5 text-[#229d13]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Secure checkout Â· Instant access after payment.</span>
              </div>
            </aside>

            {/* Right Payment Method */}
            <section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6 lg:p-7">
              <div className="mb-6">
                <div className="mb-3 inline-flex items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                  <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />
                  <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                    Method
                  </span>
                </div>

                <h2 className="flex items-center gap-2 text-2xl font-extrabold text-slate-950">
                  <CreditCard className="h-6 w-6 text-[#229d13]" />
                  Choose Payment Method
                </h2>

                <p className="mt-2 text-sm font-medium leading-6 text-slate-500">
                  Select an available payment option below to complete your
                  order.
                </p>
              </div>

              {enablePayPal && (
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                  <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-950">
                        Pay with PayPal
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-500">
                        Fast and secure payment powered by PayPal.
                      </p>
                    </div>

           
                  </div>

                  <PayPalScriptProvider
  options={{
    clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ?? "",
    currency: "USD",
    intent: "capture",
    components: "buttons",
    disableFunding: "paylater",
    enableFunding: "card",
  }}
>
  <div className="space-y-5">

    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="mb-3 font-bold text-slate-900">
        Pay with PayPal
      </h3>

      <PayPalButtons
        fundingSource={FUNDING.PAYPAL}
        style={{
          layout: "vertical",
          shape: "pill",
          label: "paypal",
        }}
        forceReRender={[orderTotal, uniqueItems.length, sessionEmail]}
        createOrder={async () => {
          const res = await fetch("/api/paypal/create-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: uniqueItems,
              siteUserEmail: sessionEmail,
              subtotal,
              discount,
              total: orderTotal,
              coupon,
            }),
          });

          const data = await res.json().catch(() => null);

          if (!res.ok || !data?.id) {
            throw new Error(data?.error || "Could not create PayPal order.");
          }

          return data.id;
        }}
        onApprove={async (data) => {
          try {
            const res = await fetch("/api/paypal/capture-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderID: data.orderID,
                siteUserEmail: sessionEmail,
                items: uniqueItems,
              }),
            });

            const captureData = await res.json().catch(() => null);

            if (res.ok && captureData?.success) {
              localStorage.removeItem("cart");
              localStorage.removeItem(TOTALS_KEY);
              window.location.href = "/checkout/success";
            } else {
              alert("Payment could not be completed. Please try again.");
            }
          } catch (err) {
            console.error("PayPal capture error:", err);
            alert("Something went wrong confirming your payment.");
          }
        }}
        onCancel={() => alert("Payment was cancelled.")}
        onError={(err) => {
          console.error("PayPal payment error:", err);
          alert("PayPal could not process your payment.");
        }}
      />
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="mb-3 font-bold text-slate-900">
        Pay with Debit or Credit Card
      </h3>

      <PayPalButtons
        fundingSource={FUNDING.CARD}
        style={{
          layout: "vertical",
          shape: "rect",
          label: "pay",
        }}
        forceReRender={[orderTotal, uniqueItems.length, sessionEmail]}
        createOrder={async () => {
          const res = await fetch("/api/paypal/create-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: uniqueItems,
              siteUserEmail: sessionEmail,
              subtotal,
              discount,
              total: orderTotal,
              coupon,
            }),
          });

          const data = await res.json().catch(() => null);

          if (!res.ok || !data?.id) {
            throw new Error(data?.error || "Could not create card order.");
          }

          return data.id;
        }}
        onApprove={async (data) => {
          try {
            const res = await fetch("/api/paypal/capture-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderID: data.orderID,
                siteUserEmail: sessionEmail,
                items: uniqueItems,
              }),
            });

            const captureData = await res.json().catch(() => null);

            if (res.ok && captureData?.success) {
              localStorage.removeItem("cart");
              localStorage.removeItem(TOTALS_KEY);
              window.location.href = "/checkout/success";
            } else {
              alert("Card payment could not be completed. Please try again.");
            }
          } catch (err) {
            console.error("Card capture error:", err);
            alert("Something went wrong confirming your card payment.");
          }
        }}
        onCancel={() => alert("Payment was cancelled.")}
        onError={(err) => {
          console.error("Card payment error:", err);
          alert("Card payment could not be processed.");
        }}
      />
    </div>

  </div>
</PayPalScriptProvider>
                </div>
              )}

              {nothingEnabled && (
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <CreditCard className="h-6 w-6" />
                  </div>

                  <h3 className="text-xl font-extrabold text-slate-950">
                    No payment methods available
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-slate-500">
                    Payment methods are currently unavailable. Please try again
                    later.
                  </p>
                </div>
              )}

              {enablePayPal && (
                <p className="mt-4 text-center text-xs font-semibold text-slate-400">
                  Powered by PayPal
                </p>
              )}
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

