import { randomUUID } from "node:crypto";
import type { Json } from "@/lib/supabase/database.types";
import {
  CheckoutInputError,
  createCheckoutQuote,
  formatUsd,
  parseRequestedItems,
  readJsonBody,
} from "@/lib/checkout";
import { createPayPalOrder, getPayPalAccessToken, getPayPalConfig, PayPalApiError } from "@/lib/paypal";
import { getVerifiedSupabaseUser } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
  }

  const user = await getVerifiedSupabaseUser();
  if (!user?.email) {
    return Response.json({ error: "Sign in with a verified email before checkout." }, { status: 401 });
  }

  let items: ReturnType<typeof parseRequestedItems>;
  try {
    const body = await readJsonBody(request);
    if (!isRecord(body)) {
      throw new CheckoutInputError("A valid cart is required.");
    }
    items = parseRequestedItems(body.items);
  } catch (error) {
    if (error instanceof CheckoutInputError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  let quote: Awaited<ReturnType<typeof createCheckoutQuote>>;
  try {
    quote = await createCheckoutQuote(items);
  } catch (error) {
    if (error instanceof CheckoutInputError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  let paypalConfig: ReturnType<typeof getPayPalConfig>;
  let accessToken: string;
  try {
    paypalConfig = getPayPalConfig();
    accessToken = await getPayPalAccessToken(paypalConfig);
  } catch (error) {
    if (error instanceof PayPalApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  const supabase = createSupabaseAdminClient();
  const orderId = randomUUID();
  const orderItems: Json = quote.items.map((item) => ({
    examId: item.examId,
    slug: item.slug,
    vendorSlug: item.vendorSlug,
    code: item.code,
    title: item.title,
    qty: item.quantity,
    price: Number(formatUsd(item.unitAmountMinor)),
  }));
  const total = Number(formatUsd(quote.totalMinor));

  const { error: insertError } = await supabase.from("orders").insert({
    id: orderId,
    user_id: user.id,
    customer_email: user.email,
    currency: quote.currency,
    subtotal: total,
    discount: 0,
    coupon: null,
    total,
    status: "pending",
    items: orderItems,
  });

  if (insertError) {
    console.error("Could not persist the PayPal order.", insertError.message);
    return Response.json({ error: "The order could not be saved. Please try again." }, { status: 503 });
  }

  let paypalOrderId: string;
  try {
    paypalOrderId = await createPayPalOrder(paypalConfig, accessToken, {
      id: orderId,
      totalMinor: quote.totalMinor,
      currency: quote.currency,
    });
  } catch (error) {
    const { data: failedOrder, error: updateError } = await supabase
      .from("orders")
      .update({ status: "failed" })
      .eq("id", orderId)
      .eq("user_id", user.id)
      .select("id")
      .maybeSingle();

    if (updateError || !failedOrder) {
      console.error(
        "Could not mark the failed PayPal order.",
        updateError?.message ?? "No pending order was updated.",
      );
      return Response.json({ error: "The order could not be finalized. Please contact support." }, { status: 503 });
    }
    if (error instanceof PayPalApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  const { data: updatedOrder, error: updateError } = await supabase
    .from("orders")
    .update({ paypal_order_id: paypalOrderId })
    .eq("id", orderId)
    .eq("user_id", user.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (updateError || !updatedOrder) {
    console.error(
      "Could not associate the PayPal order with its local record.",
      updateError?.message ?? "No pending order was updated.",
    );
    return Response.json({ error: "The PayPal order could not be saved. Please contact support." }, { status: 503 });
  }

  return Response.json(
    { id: paypalOrderId },
    { headers: { "Cache-Control": "no-store" } },
  );
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
