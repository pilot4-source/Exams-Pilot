"use client";

import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Trash2,
  ShieldCheck,
  ArrowRight,
  Loader2,
} from "lucide-react";
import {
  PayPalScriptProvider,
  PayPalButtons,
  FUNDING,
  usePayPalScriptReducer,
} from "@paypal/react-paypal-js";
import { useCart } from "@/app/cart/CartProvider";
import { Button } from "@/components/ui/button";

type CartItem = {
  slug: string;
  title: string;
  code?: string;
  price: number;
  qty?: number;
};

const SESSION_KEY = "auth_session";
const COUPON_KEY = "checkout_coupon";
const TOTALS_KEY = "checkout_totals";

// PayPal tab hi dikhega jab Client ID maujood ho (band karna ho to NEXT_PUBLIC_ENABLE_PAYPAL=false)
const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ?? "";
const ENABLE_PAYPAL =
  !!PAYPAL_CLIENT_ID && process.env.NEXT_PUBLIC_ENABLE_PAYPAL !== "false";

// Module level par rakha hai taake har render par PayPal script dobara load na ho
const PAYPAL_OPTIONS = {
  clientId: PAYPAL_CLIENT_ID,
  currency: "USD",
  intent: "capture",
  components: "buttons",
  disableFunding: "paylater",
  enableFunding: "card",
} as const;

const fmt = (n: number) => `$${n.toFixed(2)} USD`;

function getSessionEmail(): string | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw)?.email ?? null : null;
  } catch {
    return null;
  }
}

function isAuthed() {
  return !!getSessionEmail();
}

/* ---------------------------------------------------------------- */
/*  PayPal buttons (existing /api/paypal/create-order aur capture-order use hote hain) */
/* ---------------------------------------------------------------- */
type PayPalCheckoutProps = {
  items: CartItem[];
  email: string | null;
  subtotal: number;
  discount: number;
  total: number;
  coupon: string | null;
  setError: Dispatch<SetStateAction<string | null>>;
  onSuccess: () => void;
};

function PayPalCheckout({
  items,
  email,
  subtotal,
  discount,
  total,
  coupon,
  setError,
  onSuccess,
}: PayPalCheckoutProps) {
  const [{ isPending }] = usePayPalScriptReducer();

  const createOrder = async () => {
    setError(null);

    const res = await fetch("/api/paypal/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items,
        siteUserEmail: email,
        subtotal,
        discount,
        total,
        coupon,
      }),
    });

    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.id) {
      setError("We could not start the payment. Please try again.");
      throw new Error("PayPal create-order failed");
    }

    return data.id as string;
  };

  const onApprove = async (data: { orderID: string }) => {
    try {
      const res = await fetch("/api/paypal/capture-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderID: data.orderID,
          siteUserEmail: email,
          items,
        }),
      });

      const result = await res.json().catch(() => null);

      if (res.ok && result?.success) {
        onSuccess();
      } else {
        setError(
          "Your payment could not be completed. If money was deducted, contact support@examspilot.com with your PayPal receipt."
        );
      }
    } catch {
      setError(
        "Something went wrong while confirming your payment. Please contact support@examspilot.com before trying again."
      );
    }
  };

  const onCancel = () => {
    setError("Payment was cancelled. You have not been charged.");
  };

  const onError = () => {
    setError((prev) =>
      prev ?? "Payment could not be processed. Please try again."
    );
  };

  return (
    <div className="mt-5 space-y-4">
      {isPending && (
        <div className="flex items-center justify-center gap-2 py-6 text-sm font-semibold text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading payment options...
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-700">
          Pay with PayPal
        </p>
        <PayPalButtons
          fundingSource={FUNDING.PAYPAL}
          style={{ layout: "vertical", shape: "pill", label: "paypal" }}
          forceReRender={[total, items.length, email]}
          createOrder={createOrder}
          onApprove={onApprove}
          onCancel={onCancel}
          onError={onError}
        />
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-700">
          Pay with Debit or Credit Card
        </p>
        <PayPalButtons
          fundingSource={FUNDING.CARD}
          style={{ layout: "vertical", shape: "rect", label: "pay" }}
          forceReRender={[total, items.length, email]}
          createOrder={createOrder}
          onApprove={onApprove}
          onCancel={onCancel}
          onError={onError}
        />
      </div>
    </div>
  );
}
export default function CheckoutPage() {
  const router = useRouter();
  const { items, remove } = useCart();

  const [coupon, setCoupon] = useState("");
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);

  const [authed, setAuthed] = useState(false);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [payError, setPayError] = useState<string | null>(null);

  const uniqueItems = useMemo<CartItem[]>(() => {
    const map = new Map<string, CartItem>();

    for (const item of items as CartItem[]) {
      map.set(item.slug, { ...item, qty: 1 });
    }

    return Array.from(map.values());
  }, [items]);

  const subtotal = useMemo(
    () => uniqueItems.reduce((sum, item) => sum + Number(item.price ?? 0), 0),
    [uniqueItems]
  );

  const total = Math.max(0, subtotal - discount);
  const isEmpty = uniqueItems.length === 0;

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();

    if (!code) {
      setDiscount(0);
      setCouponMsg("Please enter coupon code.");

      if (typeof window !== "undefined") {
        localStorage.removeItem(COUPON_KEY);
      }

      return;
    }

    if (code === "SAVE20") {
      const discountAmount = subtotal * 0.2;

      setDiscount(discountAmount);
      setCouponMsg(`Coupon applied: 20% off (âˆ’${fmt(discountAmount)})`);

      if (typeof window !== "undefined") {
        localStorage.setItem(
          COUPON_KEY,
          JSON.stringify({ code, percent: 0.2 })
        );
      }
    } else {
      setDiscount(0);
      setCouponMsg("Coupon code is not valid.");

      if (typeof window !== "undefined") {
        localStorage.removeItem(COUPON_KEY);
      }
    }
  };

  // Login check (sirf browser mein, localStorage se)
  useEffect(() => {
    const email = getSessionEmail();
    setAuthed(!!email);
    setSessionEmail(email);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const raw = localStorage.getItem(COUPON_KEY);

      if (!raw) return;

      const saved = JSON.parse(raw) as {
        code: string;
        percent: number;
      };

      if (!saved?.code || !saved?.percent) return;

      setCoupon(saved.code);

      const discountAmount = subtotal * saved.percent;

      setDiscount(discountAmount);
      setCouponMsg(
        `Coupon applied: ${saved.percent * 100}% off (âˆ’${fmt(discountAmount)})`
      );
    } catch {
      localStorage.removeItem(COUPON_KEY);
    }
  }, [subtotal]);

  const goToLogin = () => {
    router.push(
      `/login?next=${encodeURIComponent("/checkout")}&msg=login_required`
    );
  };

  // Purana tareeqa: payment page par jao (PayPal band ho tab kaam aata hai)
  const handleCheckout = () => {
    if (!isAuthed()) {
      router.push(
        `/login?next=${encodeURIComponent(
          "/checkout/payment"
        )}&msg=login_required`
      );
      return;
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(
        TOTALS_KEY,
        JSON.stringify({
          subtotal,
          discount,
          total,
          coupon: coupon.trim().toUpperCase() || null,
        })
      );
    }

    router.push("/checkout/payment");
  };

  // Payment kamyab: coupon saaf karo, success page cart khud khaali karta hai
  const handlePaymentSuccess = () => {
    try {
      localStorage.removeItem(COUPON_KEY);
      localStorage.removeItem(TOTALS_KEY);
    } catch {
      /* ignore */
    }
    router.push("/checkout/success");
  };

  return (
    <main className="min-h-screen w-full bg-slate-50">
      <section className="relative w-full overflow-hidden py-10 sm:py-12 lg:py-16">
        {/* Same alignment as navbar */}
        <div className="relative mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          {/* Header */}
          <header className="mb-8 flex flex-col gap-5 rounded-[28px] border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur-md sm:p-6 lg:flex-row lg:items-end lg:justify-between lg:p-7">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />
                <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13] ">
                  Checkout
                </span>
              </div>

              <h1 className="text-[30px] font-extrabold leading-[38px] tracking-[-0.03em] text-slate-950  ">
                Review Your{" "}
                <span className="bg-gradient-to-r from-[#229d13] to-[#65be08] bg-clip-text text-transparent">
                  Order
                </span>
              </h1>
            </div>

            {!isEmpty && (
              <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2 text-sm font-bold text-[#229d13]">
                <ShoppingCart className="h-4 w-4" />
                {uniqueItems.length} item{uniqueItems.length > 1 ? "s" : ""} in cart
              </div>
            )}
          </header>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(360px,0.75fr)] lg:items-start xl:gap-8">
            {/* Left Items */}
            <section className="space-y-4">
              {isEmpty && (
                <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm sm:p-10">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#65be08]/10 text-[#229d13]">
                    <ShoppingCart className="h-6 w-6" />
                  </div>

                  <h2 className="text-xl font-extrabold text-slate-950">
                    Your cart is empty
                  </h2>

                  <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-slate-500">
                    Add exam PDFs to your cart and come back here to complete
                    checkout.
                  </p>

                  <button
                    type="button"
                    onClick={() => router.push("/exams")}
                    className="mt-6 inline-flex rounded-full bg-[#65be08] px-6 py-3 text-sm font-bold text-white transition-all duration-300 hover:bg-[#229d13]"
                  >
                    Browse Exams
                  </button>
                </div>
              )}

              {!isEmpty &&
                uniqueItems.map((item) => (
                  <article
                    key={item.slug}
                    className="group relative overflow-hidden rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#65be08]/60 hover:shadow-xl hover:shadow-[#65be08]/10"
                  >
                    <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#229d13] via-[#65be08] to-[#65be08]" />

                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-2 rounded-full bg-[#65be08]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#229d13]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#65be08]" />
                            Exam PDF
                          </span>

                          {item.code && (
                            <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-500">
                              Code: {item.code}
                            </span>
                          )}
                        </div>

                        <h2 className="text-base font-extrabold leading-6 text-slate-950 sm:text-lg">
                          {item.title}
                        </h2>

                        <p className="mt-2 text-sm font-medium leading-6 text-slate-500">
                          Instant digital download Â· One-time purchase Â· Lifetime
                          access.
                        </p>

                        <button
                          type="button"
                          aria-label="Remove"
                          onClick={() => remove(item.slug)}
                          className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm font-bold text-red-500 transition-colors duration-300 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove from cart
                        </button>
                      </div>

                      <div className="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                        <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                          Price
                        </span>

                        <span className="text-xl font-extrabold text-slate-950">
                          {fmt(item.price)}
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
            </section>

            {/* Right Summary */}
            <aside className="sticky top-24 rounded-[28px] border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6">
              <div className="mb-5">
                <div className="mb-3 inline-flex items-center rounded-full border border-[#65be08]/20 bg-[#65be08]/10 px-4 py-2">
                  <span className="mr-2 h-2 w-2 rounded-full bg-[#65be08]" />
                  <span className="text-xs font-bold uppercase tracking-[2px] text-[#229d13]">
                    Summary
                  </span>
                </div>

                <h3 className="text-2xl font-extrabold text-slate-950">
                  Order Summary
                </h3>
              </div>

              {/* Coupon */}
              <div>
                {couponMsg && (
                  <p
                    className={`mt-3 rounded-xl px-3 py-2 text-xs font-bold ${
                      discount > 0
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {couponMsg}
                  </p>
                )}
              </div>

              {/* Totals */}
              <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
                  <span className="text-sm font-medium text-slate-500">
                    Subtotal
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {fmt(subtotal)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
                    <span className="text-sm font-medium text-slate-500">
                      Discount
                    </span>
                    <span className="text-sm font-bold text-green-700">
                      âˆ’{fmt(discount)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between bg-white px-4 py-4">
                  <span className="text-sm font-extrabold text-slate-950">
                    Total
                  </span>
                  <span className="text-xl font-extrabold text-slate-950">
                    {fmt(total)}
                  </span>
                </div>
              </div>

              {/* Payment area */}
              {ENABLE_PAYPAL ? (
                isEmpty ? (
                  <Button
                    disabled
                    className="mt-5 h-12 w-full rounded-full !bg-[#65be08] text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Add items to continue
                  </Button>
                ) : !authed ? (
                  <div className="mt-5 space-y-3">
                    <Button
                      onClick={goToLogin}
                      className="h-12 w-full cursor-pointer rounded-full !bg-[#65be08] text-sm font-bold text-white shadow-sm transition-all duration-300 hover:!bg-[#229d13] hover:shadow-md"
                    >
                      <span className="inline-flex items-center gap-2">
                        Login to pay with PayPal
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </Button>
                    <p className="text-center text-xs font-semibold text-slate-400">
                      Please log in so we can email your PDF files.
                    </p>
                  </div>
                ) : (
                  <PayPalScriptProvider options={PAYPAL_OPTIONS}>
                    <PayPalCheckout
                      items={uniqueItems}
                      email={sessionEmail}
                      subtotal={subtotal}
                      discount={discount}
                      total={total}
                      coupon={coupon.trim().toUpperCase() || null}
                      setError={setPayError}
                      onSuccess={handlePaymentSuccess}
                    />
                  </PayPalScriptProvider>
                )
              ) : (
                <Button
                  onClick={handleCheckout}
                  disabled={isEmpty}
                  className="mt-5 h-12 w-full cursor-pointer rounded-full !bg-[#65be08] text-sm font-bold text-white shadow-sm transition-all duration-300 hover:!bg-[#229d13] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isEmpty ? (
                    "Add items to continue"
                  ) : (
                    <span className="inline-flex items-center gap-2 cursor-pointer">
                      Continue to payment
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>
              )}

              {payError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold leading-5 text-red-600"
                >
                  {payError}
                </p>
              )}

              {ENABLE_PAYPAL && !isEmpty && (
                <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#65be08]/10 px-4 py-3 text-xs font-semibold leading-5 text-[#229d13]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Secure payment powered by PayPal Â· Your PDFs are emailed
                    within 24 hours.
                  </span>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}

