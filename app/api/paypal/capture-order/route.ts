import { NextResponse } from "next/server";
import { paypalBase, paypalAuthHeader } from "@/lib/paypal";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendMail } from "@/lib/mail";

function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]!);
}

const cents = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(n * 100) : -1;
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const orderID = typeof body.orderID === "string" ? body.orderID.trim() : "";

    if (!orderID || orderID.length > 100) {
      return NextResponse.json({ success: false, error: "Invalid PayPal order ID." }, { status: 400 });
    }

    const { data: savedOrder, error: lookupError } = await supabaseAdmin
      .from("orders")
      .select("id, paypal_order_id, paypal_capture_id, customer_email, currency, subtotal, discount, total, items, status")
      .eq("paypal_order_id", orderID)
      .maybeSingle();

    if (lookupError) {
      console.error("Order lookup failed:", lookupError.message);
      return NextResponse.json({ success: false, error: "Could not verify your order." }, { status: 500 });
    }

    if (!savedOrder) {
      return NextResponse.json({ success: false, error: "Order not found." }, { status: 404 });
    }

    if (savedOrder.status === "paid") {
      return NextResponse.json({ success: true, alreadyPaid: true });
    }

    if (savedOrder.status !== "pending") {
      return NextResponse.json({ success: false, error: "This order is not awaiting payment." }, { status: 409 });
    }

    const paypalResponse = await fetch(`${paypalBase}/v2/checkout/orders/${encodeURIComponent(orderID)}/capture`, {
      method: "POST",
      headers: {
        Authorization: await paypalAuthHeader(),
        "Content-Type": "application/json",
      },
    });

    const paypalData = await paypalResponse.json();

    if (!paypalResponse.ok || paypalData?.status !== "COMPLETED") {
      console.error("PayPal capture was not completed:", paypalData);
      return NextResponse.json({ success: false, error: "PayPal has not confirmed this payment. Please retry or contact support." }, { status: 400 });
    }

    const capture = paypalData?.purchase_units?.[0]?.payments?.captures?.[0];
    const captureId = capture?.id;
    const paidAmount = cents(capture?.amount?.value);
    const expectedAmount = cents(savedOrder.total);
    const paidCurrency = capture?.amount?.currency_code;

    if (
      capture?.status !== "COMPLETED" ||
      !captureId ||
      paidAmount !== expectedAmount ||
      paidCurrency !== savedOrder.currency
    ) {
      console.error("PayPal capture verification mismatch:", {
        orderID, captureId, paidAmount, expectedAmount, paidCurrency,
      });
      return NextResponse.json({ success: false, error: "Payment details did not match the saved order. Please contact support." }, { status: 409 });
    }

    const { data: updated, error: updateError } = await supabaseAdmin
      .from("orders")
      .update({
        status: "paid",
        paypal_capture_id: captureId,
        paid_at: new Date().toISOString(),
      })
      .eq("id", savedOrder.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (updateError) {
      console.error("Order paid update failed:", updateError.message);
      return NextResponse.json({ success: false, error: "Payment was captured but order confirmation needs support review." }, { status: 500 });
    }

    if (!updated) {
      const { data: latest } = await supabaseAdmin
        .from("orders")
        .select("status")
        .eq("id", savedOrder.id)
        .maybeSingle();

      if (latest?.status === "paid") {
        return NextResponse.json({ success: true, alreadyPaid: true });
      }
      return NextResponse.json({ success: false, error: "Payment captured; order status needs support review." }, { status: 409 });
    }

    const items = Array.isArray(savedOrder.items) ? savedOrder.items : [];
    const itemsHtml = items.map((item: any) =>
      `<li><b>${escapeHtml(item.code)} - ${escapeHtml(item.title)}</b>: USD ${escapeHtml(Number(item.price).toFixed(2))}</li>`
    ).join("");

    const amountText = escapeHtml(capture.amount.value);
    const safeOrderID = escapeHtml(orderID);

    try {
      await sendMail({
        to: savedOrder.customer_email,
        subject: "Your ExamsPilot Payment is Confirmed",
        html: `
          <div style="font-family:Arial,sans-serif;color:#333;line-height:1.6;max-width:600px;margin:auto">
            <h2 style="color:#65be08">Payment Confirmation</h2>
            <p>Thank you for your purchase from ExamsPilot.</p>
            <p><b>Order ID:</b> ${safeOrderID}</p>
            <ul>${itemsHtml}</ul>
            <p><b>Total Paid:</b> USD ${amountText}</p>
            <p>Your exam PDF materials will be sent within 24 hours.</p>
            <p>Support: support@examspilot.com</p>
          </div>
        `,
      });

      if (process.env.ADMIN_EMAIL) {
        await sendMail({
          to: process.env.ADMIN_EMAIL,
          subject: `New ExamsPilot Payment - Order ${orderID}`,
          html: `<p>Payment confirmed.</p><p>Order: ${safeOrderID}</p><p>Customer: ${escapeHtml(savedOrder.customer_email)}</p><p>Total: USD ${amountText}</p><ul>${itemsHtml}</ul>`,
        });
      }
    } catch (mailError) {
      console.error("Payment confirmation email failed:", mailError);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Capture order error:", error);
    return NextResponse.json({ success: false, error: "Unable to confirm payment. Please contact support if your account was charged." }, { status: 500 });
  }
}