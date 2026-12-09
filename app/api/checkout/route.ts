import { stripe } from "@/lib/stripe";
import { NextResponse } from "next/server";

type CartItem = { slug: string; title: string; code?: string; price: number; qty?: number };

export async function POST(req: Request) {
  try {
    const { items, email: buyerEmail, name: buyerName } = (await req.json()) as {
      items: CartItem[];
      email?: string;
      name?: string;
    };

    if (!items?.length) {
      return NextResponse.json({ error: "No items" }, { status: 400 });
    }

    // one-per-slug, single-qty
    const unique = Array.from(new Map(items.map(i => [i.slug, { ...i, qty: 1 }])).values());
    const [first] = unique;

    // keep a tiny cart snapshot for webhook fallbacks
    const cartJson = JSON.stringify(unique.map(i => ({ title: i.title, code: i.code ?? "" })));

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: buyerEmail,
      // --- IMPORTANT: put headline info into metadata (session + PI) ---
      metadata: {
        examTitle: first?.title ?? "",
        examCode: first?.code ?? "",
        cartJson,
        name: buyerName ?? "",
        email: buyerEmail ?? "",
        userLogin: buyerEmail ?? "",
      },
      payment_intent_data: {
        metadata: {
          examTitle: first?.title ?? "",
          examCode: first?.code ?? "",
          cartJson,
          name: buyerName ?? "",
          email: buyerEmail ?? "",
          userLogin: buyerEmail ?? "",
        },
      },
      line_items: unique.map(i => ({
        // Use price_data so product_data.name exists (webhook fallback)
        price_data: {
          currency: "usd",
          unit_amount: Math.round(Number(i.price) * 100),
          product_data: {
            name: i.title || "Exam",
            metadata: { code: i.code ?? "" }, // another fallback the webhook already reads
          },
        },
        quantity: 1,
      })),
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/payment`,
    });

    return NextResponse.json({ id: session.id, url: session.url });
  } catch (e) {
    console.error("/api/checkout failed", e);
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
