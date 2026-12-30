import {
  CheckoutInputError,
  formatUsd,
  readJsonBody,
} from "@/lib/checkout";
import { capturePayPalOrder, getPayPalAccessToken, getPayPalConfig, PayPalApiError } from "@/lib/paypal";
import { getVerifiedSupabaseUser } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database, Json } from "@/lib/supabase/database.types";
import { sendMail } from "@/lib/mail";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type CaptureResult =
  | { status: "COMPLETED"; captureId: string }
  | { status: "PENDING" }
  | { status: "FAILED" };

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
  }

  const user = await getVerifiedSupabaseUser();
  if (!user) {
    return Response.json({ error: "Sign in with a verified email before checkout." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    if (error instanceof CheckoutInputError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  if (!isRecord(body) || typeof body.orderID !== "string" || !/^[A-Za-z0-9-]{5,64}$/.test(body.orderID)) {
    return Response.json({ error: "A valid PayPal order ID is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id,paypal_order_id,paypal_capture_id,user_id,currency,total,status,items")
    .eq("paypal_order_id", body.orderID)
    .eq("user_id", user.id)
    .maybeSingle();

  if (orderError) {
    console.error("Could not load the PayPal order.", orderError.message);
    return Response.json({ error: "The order could not be verified." }, { status: 503 });
  }
  if (!order) {
    return Response.json({ error: "The order was not found for this account." }, { status: 404 });
  }
  if (order.status === "paid" && order.paypal_capture_id) {
    return completedOrderResponse(order);
  }
  if (order.status !== "pending" || !order.paypal_order_id) {
    return Response.json({ error: "This order cannot be captured." }, { status: 409 });
  }

  let captureResponse: unknown;
  try {
    const config = getPayPalConfig();
    const accessToken = await getPayPalAccessToken(config);
    captureResponse = await capturePayPalOrder(
      config,
      accessToken,
      order.paypal_order_id,
      order.id,
    );
  } catch (error) {
    if (error instanceof PayPalApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  let capture: CaptureResult;
  try {
    capture = parseCompletedCapture(
      captureResponse,
      order.paypal_order_id,
      order.id,
      toMinorUnits(order.total),
      order.currency,
    );
  } catch (error) {
    if (error instanceof PayPalApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  if (capture.status === "PENDING") {
    return Response.json(
      { orderID: order.paypal_order_id, status: "PENDING" },
      { status: 202, headers: { "Cache-Control": "no-store" } },
    );
  }
  if (capture.status === "FAILED") {
    const { data: failedOrder, error: updateError } = await supabase
      .from("orders")
      .update({ status: "failed" })
      .eq("id", order.id)
      .eq("user_id", user.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();
    if (updateError || !failedOrder) {
      console.error(
        "Could not record the declined PayPal payment.",
        updateError?.message ?? "No pending order was updated.",
      );
      return Response.json({ error: "The payment failed and its order state could not be saved." }, { status: 503 });
    }
    return Response.json({ error: "PayPal did not complete the payment.", status: "FAILED" }, { status: 409 });
  }

  const { error: completionError } = await supabase.rpc("complete_paypal_order", {
    p_order_id: order.id,
    p_user_id: user.id,
    p_capture_id: capture.captureId,
  });

  if (completionError) {
    console.error("Could not atomically finalize the PayPal payment.", completionError.message);
    return Response.json(
      {
        orderID: order.paypal_order_id,
        status: "PENDING",
        message: "PayPal captured the payment; access is still being finalized.",
      },
      { status: 202, headers: { "Cache-Control": "no-store" } },
    );
  }

  // PayPal purchase admin notification (best-effort; never blocks payment)
  try {
    const adminEmail =
      process.env.ADMIN_EMAIL ||
      process.env.FROM_EMAIL ||
      process.env.SMTP_USER;

    if (
      adminEmail &&
      process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      user.email
    ) {
      const examItems = parseOrderItems(order.items);
      const customerName =
        typeof user.user_metadata?.full_name === "string"
          ? user.user_metadata.full_name
          : "Not provided";

      const escapeHtml = (value: string) =>
        value.replace(/[&<>"']/g, (character) => {
          const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          };
          return entities[character];
        });

      const examList = examItems
        .map(
          (item) =>
            `<li><strong>${escapeHtml(item.title)}</strong> — ${escapeHtml(item.code)}</li>`,
        )
        .join("");

      const amount = `${order.total} ${order.currency}`;

      await sendMail({
        to: adminEmail,
        subject: `New PayPal Purchase — Order ${order.paypal_order_id}`,
        text: [
          "A PayPal purchase was successfully completed.",
          `Customer: ${user.email}`,
          `Name: ${customerName}`,
          `Order ID: ${order.paypal_order_id}`,
          `Capture ID: ${capture.captureId}`,
          `Amount: ${amount}`,
          "Exams:",
          ...examItems.map((item) => `${item.title} (${item.code})`),
        ].join("\n"),
        html: `
          <h2>New PayPal Purchase</h2>
          <p>A PayPal payment was successfully completed.</p>
          <p><strong>Customer:</strong> ${escapeHtml(user.email)}</p>
          <p><strong>Name:</strong> ${escapeHtml(customerName)}</p>
          <p><strong>Order ID:</strong> ${escapeHtml(order.paypal_order_id)}</p>
          <p><strong>Capture ID:</strong> ${escapeHtml(capture.captureId)}</p>
          <p><strong>Amount:</strong> ${escapeHtml(amount)}</p>
          <h3>Purchased Exams</h3>
          <ul>${examList}</ul>
        `,
      });
    }
  } catch (notificationError) {
    console.error(
      "PayPal purchase admin notification failed.",
      notificationError instanceof Error
        ? notificationError.message
        : "Unknown email error",
    );
  }

  return completedOrderResponse(order);
}

function parseCompletedCapture(
  value: unknown,
  paypalOrderId: string,
  localOrderId: string,
  expectedTotalMinor: number,
  expectedCurrency: string,
): CaptureResult {
  if (
    !isRecord(value) ||
    value.id !== paypalOrderId ||
    value.intent !== "CAPTURE" ||
    !Array.isArray(value.purchase_units) ||
    value.purchase_units.length !== 1
  ) {
    throw new PayPalApiError("PayPal's payment response could not be verified.", 502);
  }

  const purchaseUnit = value.purchase_units[0];
  if (
    !isRecord(purchaseUnit) ||
    purchaseUnit.reference_id !== localOrderId ||
    !isRecord(purchaseUnit.payments) ||
    !Array.isArray(purchaseUnit.payments.captures) || purchaseUnit.payments.captures.length !== 1
  ) {
    throw new PayPalApiError("PayPal's payment response could not be verified.", 502);
  }

  const capture = purchaseUnit.payments.captures[0];
  if (
    !isRecord(capture) ||
    !isRecord(capture.amount) ||
    capture.amount.currency_code !== expectedCurrency ||
    capture.amount.value !== formatUsd(expectedTotalMinor)
  ) {
    throw new PayPalApiError("The captured payment did not match the order.", 502);
  }

  if (value.status === "PENDING" || capture.status === "PENDING") {
    return { status: "PENDING" };
  }
  if (
    ["DECLINED", "DENIED", "VOIDED", "FAILED"].includes(String(value.status)) ||
    ["DECLINED", "DENIED", "VOIDED", "FAILED"].includes(String(capture.status))
  ) {
    return { status: "FAILED" };
  }
  if (
    value.status !== "COMPLETED" ||
    capture.status !== "COMPLETED" ||
    typeof capture.id !== "string" ||
    !capture.id
  ) {
    throw new PayPalApiError("PayPal has not confirmed a completed payment.", 409);
  }

  return { status: "COMPLETED", captureId: capture.id };
}

function completedOrderResponse(order: Pick<OrderRow, "paypal_order_id" | "items">) {
  if (!order.paypal_order_id) {
    throw new Error("The persisted order is missing its PayPal order ID.");
  }
  const items = parseOrderItems(order.items);
  return Response.json(
    {
      orderID: order.paypal_order_id,
      status: "COMPLETED",
      items,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

function parseOrderItems(value: Json): Array<{ code: string; title: string }> {
  if (!Array.isArray(value)) {
    throw new Error("The persisted order contains invalid exam items.");
  }
  return value.map((item) => {
    if (
      typeof item !== "object" ||
      item === null ||
      Array.isArray(item) ||
      typeof item.code !== "string" ||
      typeof item.title !== "string"
    ) {
      throw new Error("The persisted order contains invalid exam items.");
    }
    return { code: item.code, title: item.title };
  });
}

function toMinorUnits(value: number): number {
  const minorUnits = Math.round(value * 100);
  if (!Number.isFinite(value) || !Number.isSafeInteger(minorUnits) || Math.abs(value * 100 - minorUnits) > 0.000001) {
    throw new Error("The persisted order total is invalid.");
  }
  return minorUnits;
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
