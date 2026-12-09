import { stripe } from "@/lib/stripe";
import Stripe from "stripe";
import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mail"


const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;
export const runtime = "nodejs";

function unwrapStripe<T>(resp: Stripe.Response<T>): T;
function unwrapStripe<T>(resp: T): T;
function unwrapStripe<T>(resp: T | Stripe.Response<T>): T {
  const r = resp as unknown as Record<string, unknown>;
  const maybeData =
    r && Object.prototype.hasOwnProperty.call(r, "data")
      ? (r as unknown as { data: T }).data
      : undefined;
  return maybeData ?? (resp as T);
}

/** Safe getter from cartJson (first item) */
function headlineFromCartJson(cartJson?: string | null): { title?: string; code?: string } {
  try {
    if (!cartJson) return {};
    const arr = JSON.parse(cartJson) as Array<{ title?: string; code?: string }>;
    const first = Array.isArray(arr) ? arr[0] : undefined;
    return { title: first?.title, code: first?.code };
  } catch {
    return {};
  }
}

/** Send both emails (customer has NO login email; admin includes login email) */
async function notify({
  name,
  email,         // buyer email (also the login)
  adminLogin,    // login email included ONLY in admin email
  examTitle,
  examCode,
  piId,
  amountUsd,
}: {
  name?: string;
  email?: string;
  adminLogin?: string;
  examTitle?: string;
  examCode?: string;
  piId?: string;
  amountUsd?: string;
}) {
  const adminEmail = process.env.ADMIN_EMAIL;

  // ---- Customer email (NO login line) ----
  if (email) {
    try {
      await sendMail({
        to: email,
        subject: `Your purchase is confirmed – ${examTitle || "Exam"}${examCode ? ` (${examCode})` : ""}`,
        html: `
          <div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;max-width:560px;margin:auto">
            <h2 style="margin:0 0 8px">Payment Successful</h2>
            <p style="margin:0 0 12px">Hi ${name || "there"},</p>
            <p style="margin:0 0 12px">Thank you for your purchase on <strong>ExamsPilot</strong>.</p>
            <ul style="margin:0 0 12px; padding-left: 18px">
              <li><strong>Exam:</strong> ${examTitle || "N/A"}${examCode ? ` (${examCode})` : ""}</li>
              <li><strong>Payment Intent:</strong> ${piId || "N/A"}</li>
              <li><strong>Amount:</strong> $${amountUsd || "0.00"} USD</li>
            </ul>
          </div>
        `,
      });
      console.log("[webhook] customer email sent:", email);
    } catch (e) {
      console.error("[webhook] customer email error:", e);
    }
  } else {
    console.warn("[webhook] no customer email present");
  }

  // ---- Admin/support email (INCLUDES login email) ----
  if (adminEmail) {
    try {
      await sendMail({
        to: adminEmail,
        subject: `New order – ${examTitle || "Exam"}${examCode ? ` (${examCode})` : ""} – $${amountUsd || "0.00"}`,
        html: `
          <div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;max-width:560px;margin:auto">
            <h2 style="margin:0 0 8px">New Payment Received</h2>
            <ul style="margin:0; padding-left: 18px">
              <li><strong>PI:</strong> ${piId || "N/A"}</li>
              <li><strong>Amount:</strong> $${amountUsd || "0.00"} USD</li>
              <li><strong>Customer:</strong> ${name || "N/A"} &lt;${email || "N/A"}&gt;</li>
              <li><strong>Login Email:</strong> ${adminLogin || email || "N/A"}</li>
              <li><strong>Exam:</strong> ${examTitle || "N/A"}${examCode ? ` (${examCode})` : ""}</li>
            </ul>
          </div>
        `,
      });
      console.log("[webhook] admin email sent");
    } catch (e) {
      console.error("[webhook] admin email error:", e);
    }
  }
}

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  if (!sig) return new NextResponse("Missing signature", { status: 400 });

  const rawBody = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, endpointSecret);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[webhook] verify failed:", msg);
    return new NextResponse(`Webhook Error: ${msg}`, { status: 400 });
  }

  /** ---- Primary: Checkout Session (best: has customer details + line items) */
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const expandedResp = await stripe.checkout.sessions.retrieve(session.id, {
      expand: ["payment_intent", "customer"],
    });
    const expanded = unwrapStripe<Stripe.Checkout.Session>(expandedResp);

    // Line items → get product name + product.metadata.code
    const itemsResp = await stripe.checkout.sessions.listLineItems(expanded.id, {
      expand: ["data.price.product"],
      limit: 10,
    });
    const items = unwrapStripe<Stripe.ApiList<Stripe.LineItem>>(itemsResp).data;
    const first = items[0];
    const product = first?.price?.product as Stripe.Product | undefined;

    const titleFromProduct = product?.name || first?.description || first?.price?.nickname || "";
    const codeFromProduct  =
      (product?.metadata && (product.metadata as Record<string, string | undefined>).code) || "";

    // PI for amount + metadata fallbacks
    const pi = expanded.payment_intent as Stripe.PaymentIntent | null;
    const amountUsd = pi
      ? (pi.amount_received / 100).toFixed(2)
      : ((expanded.amount_total ?? 0) / 100).toFixed(2);

    const loginEmail =
      expanded.customer_details?.email ||
      expanded.customer_email ||
      (pi?.metadata?.userLogin ?? pi?.metadata?.email) ||
      "";

    const name =
      expanded.customer_details?.name ||
      expanded.metadata?.name ||
      pi?.metadata?.name ||
      "";

    // Try cartJson (from your /api/checkout) as another solid fallback
    const { title: titleFromCart, code: codeFromCart } =
      headlineFromCartJson((expanded.metadata?.cartJson as string | undefined) ?? (pi?.metadata?.cartJson as string | undefined));

    // Final title/code resolution (strongest → weakest)
    const examTitle = (
      expanded.metadata?.examTitle ||
      pi?.metadata?.examTitle ||
      titleFromProduct ||
      titleFromCart ||
      ""
    ).trim();

    const examCode = (
      expanded.metadata?.examCode ||
      pi?.metadata?.examCode ||
      codeFromProduct ||
      codeFromCart ||
      ""
    ).trim();

    const buyerEmail =
      (expanded.customer_details?.email ||
        expanded.customer_email ||
        pi?.metadata?.email ||
        "").trim();

    console.log("[webhook] checkout.session.completed", {
      buyerEmail,
      loginEmail,
      name,
      examTitle,
      examCode,
      pi: pi?.id,
      amountUsd,
    });

    // Customer: NO login line; Admin: includes loginEmail
    await notify({
      name: name || undefined,
      email: buyerEmail || undefined,
      adminLogin: loginEmail || undefined,
      examTitle: examTitle || undefined,
      examCode: examCode || undefined,
      piId: pi?.id,
      amountUsd,
    });

    return NextResponse.json({ received: true });
  }

  /** ---- Fallback: PaymentIntent flow (Elements or PI-only) */
  if (event.type === "payment_intent.succeeded") {
    const piFromEvent = event.data.object as Stripe.PaymentIntent;

    // Expand latest_charge to get a billing email if needed
    const piResp = await stripe.paymentIntents.retrieve(piFromEvent.id, {
      expand: ["latest_charge", "latest_charge.billing_details"],
    });
    const pi = unwrapStripe<Stripe.PaymentIntent>(piResp);

    // If you created PI in /api/checkout with metadata + cartJson, we can reconstruct
    const latest = pi.latest_charge;
    let charge: Stripe.Charge | undefined;
    if (latest && typeof latest !== "string") {
      charge = latest as Stripe.Charge;
    } else if (typeof latest === "string") {
      const chResp = await stripe.charges.retrieve(latest, { expand: ["billing_details"] });
      charge = unwrapStripe<Stripe.Charge>(chResp);
    }

    const amountUsd = (pi.amount_received / 100).toFixed(2);

    const buyerEmail =
      (pi.metadata?.email ||
        charge?.billing_details?.email ||
        "").trim();

    const loginEmail =
      (pi.metadata?.userLogin ||
        pi.metadata?.email ||
        charge?.billing_details?.email ||
        "").trim();

    // Resolve exam title/code from metadata OR cartJson
    const { title: titleFromCart, code: codeFromCart } =
      headlineFromCartJson(pi.metadata?.cartJson);

    const examTitle = (pi.metadata?.examTitle || titleFromCart || "").trim();
    const examCode  = (pi.metadata?.examCode  || codeFromCart  || "").trim();
    const name      = (pi.metadata?.name || "").trim();

    console.log("[webhook] payment_intent.succeeded", {
      buyerEmail,
      loginEmail,
      name,
      examTitle,
      examCode,
      pi: pi.id,
      amountUsd,
    });

    await notify({
      name: name || undefined,
      email: buyerEmail || undefined,      // customer
      adminLogin: loginEmail || undefined, // admin only
      examTitle: examTitle || undefined,
      examCode: examCode || undefined,
      piId: pi.id,
      amountUsd,
    });

    return NextResponse.json({ received: true });
  }

  // ignore other events
  return NextResponse.json({ received: true });
}
