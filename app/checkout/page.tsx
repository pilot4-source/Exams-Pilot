"use client";

import { useEffect, useMemo, useState } from "react";
import {
  PayPalButtons,
  PayPalCardFieldsForm,
  PayPalCardFieldsProvider,
  PayPalScriptProvider,
  usePayPalCardFields,
} from "@paypal/react-paypal-js";
import { ArrowLeft, LockKeyhole, ShieldCheck, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/app/cart/CartProvider";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Quote = {
  currency: "USD";
  totalMinor: number;
  items: Array<{
    slug: string;
    vendorSlug: string;
    code: string;
    title: string;
    quantity: number;
    unitAmountMinor: number;
  }>;
};

const paypalClientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID?.trim();
const paypalEnabled = ["true", "1", "yes", "enabled"].includes(
  process.env.NEXT_PUBLIC_ENABLE_PAYPAL?.trim().toLowerCase() ?? "",
);
const paypalOptions = paypalClientId && paypalEnabled
  ? {
      clientId: paypalClientId,
      currency: "USD",
      intent: "capture" as const,
      components: "buttons,card-fields",
    }
  : null;

export default function CheckoutPage() {
  const router = useRouter();
  const cart = useCart();
  const [authState, setAuthState] = useState<"loading" | "signed-in" | "signed-out">("loading");
  const [customerEmail, setCustomerEmail] = useState<string | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [paying, setPaying] = useState(false);
  const [retryOrderID, setRetryOrderID] = useState<string | null>(null);

  const requestedItems = useMemo(
    () => cart.items.map(({ slug, vendorSlug, qty }) => ({ slug, vendorSlug, quantity: qty })),
    [cart.items],
  );

  useEffect(() => {
    let active = true;
    const supabase = createSupabaseBrowserClient();
    const readUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!active) return;
      if (error && error.name !== "AuthSessionMissingError" && error.status !== 401) {
        console.error("Could not verify the checkout session.", error);
        setAuthState("signed-out");
        return;
      }
      const user = data.user;
      if (user?.email && user.email_confirmed_at) {
        setCustomerEmail(user.email);
        setAuthState("signed-in");
      } else {
        setCustomerEmail(null);
        setAuthState("signed-out");
      }
    };

    void readUser();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      if (user?.email && user.email_confirmed_at) {
        setCustomerEmail(user.email);
        setAuthState("signed-in");
      } else {
        setCustomerEmail(null);
        setAuthState("signed-out");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (authState !== "signed-in") {
      setQuote(null);
      setQuoteError(
        authState === "signed-out"
          ? "Sign in with a verified email to purchase exams."
          : null,
      );
      setLoadingQuote(false);
      return;
    }

    if (requestedItems.length === 0) {
      setQuote(null);
      setQuoteError(null);
      return;
    }

    let active = true;
    setLoadingQuote(true);
    setQuote(null);
    setQuoteError(null);
    fetch("/api/paypal/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: requestedItems }),
    })
      .then(async (response) => {
        const result: unknown = await response.json();
        if (!response.ok) {
          throw new Error(getErrorMessage(result, "Could not verify the cart."));
        }
        if (!isQuote(result)) {
          throw new Error("The server returned an invalid price quote.");
        }
        return result;
      })
      .then((result) => {
        if (active) setQuote(result);
      })
      .catch((error: unknown) => {
        if (active) {
          setQuoteError(
            error instanceof Error ? error.message : "Could not verify the cart.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadingQuote(false);
      });

    return () => {
      active = false;
    };
  }, [authState, requestedItems]);

  const readyToPay =
    Boolean(paypalOptions) &&
    Boolean(quote) &&
    authState === "signed-in" &&
    !retryOrderID &&
    !paying &&
    !loadingQuote;

  async function createOrder(): Promise<string> {
    setPaymentError(null);
    setPaying(true);
    try {
      const result = await postJson("/api/paypal/create-order", { items: requestedItems });
      if (!isRecord(result) || typeof result.id !== "string") {
        throw new Error("PayPal did not return an order ID.");
      }
      return result.id;
    } finally {
      setPaying(false);
    }
  }

  async function captureOrder(orderID: string): Promise<void> {
    setPaymentError(null);
    setPaying(true);
    try {
      const response = await fetch("/api/paypal/capture-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderID }),
      });
      const result: unknown = await response.json();
      if (!response.ok && response.status !== 202) {
        if (isRecord(result) && result.status === "FAILED") {
          setRetryOrderID(null);
          router.push(`/checkout/success?orderID=${encodeURIComponent(orderID)}`);
          return;
        }
        throw new Error(getErrorMessage(result, "Payment request failed."));
      }
      if (!isRecord(result) || typeof result.status !== "string") {
        throw new Error("The server returned an invalid payment status.");
      }
      if (result.status === "PENDING") {
        setRetryOrderID(null);
        router.push(`/checkout/success?orderID=${encodeURIComponent(orderID)}`);
        return;
      }
      if (result.status !== "COMPLETED") {
        throw new Error("PayPal did not complete the payment.");
      }
      setRetryOrderID(null);
      cart.clear();
      router.push(`/checkout/success?orderID=${encodeURIComponent(orderID)}`);
    } finally {
      setPaying(false);
    }
  }

  function reportPaymentError(error: unknown) {
    setPaymentError(
      error instanceof Error
        ? error.message
        : "Payment could not be completed. Please try again.",
    );
  }

  async function retryCapture() {
    if (!retryOrderID) return;
    try {
      await captureOrder(retryOrderID);
    } catch (error) {
      reportPaymentError(error);
    }
  }

  function handlePaymentCancel() {
    setRetryOrderID(null);
    setPaymentError("Payment was cancelled. No payment was captured.");
  }

  return (
    <main className="min-h-[65vh] bg-slate-50 px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#229d13]"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue shopping
        </Link>

        <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
              Secure checkout
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {authState === "signed-in"
                ? `Signed in as ${customerEmail}. Your purchases will be linked to this account.`
                : "Sign in with a verified account to purchase exams and keep access across devices."}
            </p>

            {authState === "signed-out" && (
              <Link
                href="/login?next=%2Fcheckout"
                className="mt-5 inline-flex rounded-lg bg-[#65be08] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#229d13]"
              >
                Sign in to continue
              </Link>
            )}

            {cart.error && (
              <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                {cart.error}
              </p>
            )}
            {quoteError && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {quoteError}
              </p>
            )}
            {!paypalOptions && (
              <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                PayPal checkout is unavailable in this deployment.
              </p>
            )}
            {paymentError && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {paymentError}
              </p>
            )}
            {retryOrderID && (
              <button
                type="button"
                onClick={retryCapture}
                disabled={paying}
                className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                {paying ? "Checking payment…" : "Retry payment verification"}
              </button>
            )}

            {cart.items.length > 0 && (
              <div className="mt-8 border-t border-slate-200 pt-7">
                <h2 className="text-lg font-bold text-slate-900">Payment method</h2>
                {authState === "loading" && (
                  <p className="mt-2 text-sm text-slate-500">Verifying your account…</p>
                )}
                {paypalOptions && quote && (
                  <PayPalScriptProvider options={paypalOptions}>
                    <div className="mt-5 space-y-6">
                      <div>
                        <p className="mb-3 text-sm font-semibold text-slate-700">PayPal</p>
                        <PayPalButtons
                          style={{ layout: "vertical", shape: "rect", label: "paypal" }}
                          disabled={!readyToPay}
                          createOrder={createOrder}
                          onApprove={async (data) => {
                            if (!data.orderID) {
                              reportPaymentError(new Error("PayPal did not provide an order ID."));
                              return;
                            }
                            try {
                              await captureOrder(data.orderID);
                            } catch (error) {
                              setRetryOrderID(data.orderID);
                              reportPaymentError(error);
                            }
                          }}
                          onError={reportPaymentError}
                          onCancel={handlePaymentCancel}
                        />
                      </div>

                      <div className="border-t border-slate-200 pt-5">
                        <p className="mb-3 text-sm font-semibold text-slate-700">
                          Debit or credit card
                        </p>
                        <PayPalCardFieldsProvider
                          createOrder={createOrder}
                          onApprove={async (data) => {
                            if (!data.orderID) {
                              reportPaymentError(new Error("PayPal did not provide an order ID."));
                              return;
                            }
                            try {
                              await captureOrder(data.orderID);
                            } catch (error) {
                              setRetryOrderID(data.orderID);
                              reportPaymentError(error);
                            }
                          }}
                          onError={reportPaymentError}
                        >
                          <PayPalCardFieldsForm />
                          <CardFieldsSubmitButton
                            disabled={!readyToPay}
                            onError={reportPaymentError}
                          />
                        </PayPalCardFieldsProvider>
                      </div>
                    </div>
                  </PayPalScriptProvider>
                )}
                {loadingQuote && (
                  <p className="mt-4 text-sm text-slate-500">Verifying current product prices…</p>
                )}
              </div>
            )}
          </section>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="text-xl font-extrabold text-slate-950">Your order</h2>
            {cart.items.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-slate-600">Your cart is empty.</p>
                <Link
                  href="/"
                  className="mt-4 inline-flex rounded-lg bg-[#65be08] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#229d13]"
                >
                  Browse exams
                </Link>
              </div>
            ) : (
              <>
                <ul className="mt-5 divide-y divide-slate-100">
                  {cart.items.map((item) => {
                    const serverItem = quote?.items.find(
                      (quoted) =>
                        quoted.slug === item.slug.trim().toLowerCase() &&
                          (!item.vendorSlug ||
                            quoted.vendorSlug === item.vendorSlug.trim().toLowerCase()),
                    );
                    const itemKey = item.vendorSlug
                      ? `${item.vendorSlug}/${item.slug}`
                      : item.slug;
                    return (
                        <li key={itemKey} className="flex items-start justify-between gap-3 py-4">
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900">{serverItem?.title ?? item.title}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {serverItem?.code ?? item.code} · Qty {item.qty}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <label className="sr-only" htmlFor={`quantity-${itemKey}`}>
                              Quantity for {item.title}
                            </label>
                            <select
                              id={`quantity-${itemKey}`}
                              value={item.qty}
                              onChange={(event) =>
                                cart.setQuantity(item.slug, Number(event.target.value), item.vendorSlug)
                              }
                              className="rounded border border-slate-300 px-2 py-1 text-xs"
                            >
                              {Array.from({ length: 10 }, (_, index) => index + 1).map((quantity) => (
                                <option key={quantity} value={quantity}>
                                  Qty {quantity}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => cart.remove(item.slug, item.vendorSlug)}
                              aria-label={`Remove ${item.title}`}
                              className="rounded p-1 text-slate-500 hover:bg-red-50 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <span className="shrink-0 text-sm font-bold text-slate-900">
                          {serverItem
                            ? `$${((serverItem.unitAmountMinor * serverItem.quantity) / 100).toFixed(2)}`
                            : loadingQuote
                              ? "Verifying…"
                              : "Unavailable"}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex justify-between border-t border-slate-200 pt-4 text-base font-extrabold text-slate-950">
                  <span>Total</span>
                  <span>
                    {quote
                      ? `$${(quote.totalMinor / 100).toFixed(2)} USD`
                      : loadingQuote
                        ? "Verifying…"
                        : "Unavailable"}
                  </span>
                </div>
                <div className="mt-5 space-y-2 text-xs leading-5 text-slate-500">
                  <p className="flex items-center gap-2">
                    <LockKeyhole className="h-4 w-4 shrink-0 text-[#229d13]" />
                    Payment details are processed by PayPal.
                  </p>
                  <p className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#229d13]" />
                    Access is granted only after server-verified payment capture.
                  </p>
                </div>
                {paying && (
                  <p role="status" className="mt-4 text-sm font-semibold text-slate-600">
                    Processing payment…
                  </p>
                )}
              </>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

function CardFieldsSubmitButton({
  disabled,
  onError,
}: {
  disabled: boolean;
  onError: (error: unknown) => void;
}) {
  const { cardFieldsForm } = usePayPalCardFields();

  async function submitPayment() {
    if (!cardFieldsForm || typeof cardFieldsForm.submit !== "function") {
      onError(new Error("Debit and credit card fields are not available for this PayPal account."));
      return;
    }
    try {
      await cardFieldsForm.submit();
    } catch (error) {
      onError(error);
    }
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={submitPayment}
      className="mt-5 w-full rounded-md bg-[#003087] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#001f5b] disabled:cursor-not-allowed disabled:opacity-50"
    >
      Pay with card
    </button>
  );
}

async function postJson(url: string, body: unknown): Promise<unknown> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result: unknown = await response.json();
  if (!response.ok) {
    throw new Error(getErrorMessage(result, "Payment request failed."));
  }
  return result;
}

function getErrorMessage(value: unknown, fallback: string): string {
  return isRecord(value) && typeof value.error === "string" ? value.error : fallback;
}

function isQuote(value: unknown): value is Quote {
  return (
    isRecord(value) &&
    value.currency === "USD" &&
    typeof value.totalMinor === "number" &&
    Number.isSafeInteger(value.totalMinor) &&
    Array.isArray(value.items) &&
    value.items.every(
      (item) =>
        isRecord(item) &&
        typeof item.slug === "string" &&
        typeof item.vendorSlug === "string" &&
        typeof item.code === "string" &&
        typeof item.title === "string" &&
        typeof item.quantity === "number" &&
        Number.isSafeInteger(item.quantity) &&
        typeof item.unitAmountMinor === "number" &&
        Number.isSafeInteger(item.unitAmountMinor) &&
        item.quantity > 0 &&
        item.unitAmountMinor > 0,
    )
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
