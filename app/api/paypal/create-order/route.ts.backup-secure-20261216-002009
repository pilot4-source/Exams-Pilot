// app/api/paypal/create-order/route.ts
import { NextResponse } from "next/server";
import { paypalBase, paypalAuthHeader } from "@/lib/paypal";

type Item = {
  title: string;
  price: number;
  qty?: number;
  code?: string;
  slug: string;
};

export async function POST(req: Request) {
  const {
    items = [],
    siteUserEmail,
    subtotal,
    discount,
    total,
  } = await req.json();

  // 1) Calculate total from items as a safe fallback
  const itemsTotal = (items as Item[]).reduce(
    (s, it) => s + Number(it.price ?? 0) * Number(it.qty ?? 1),
    0
  );

  // 2) Gross (before discount) and discount
  const gross = typeof subtotal === "number" ? subtotal : itemsTotal;
  const disc = typeof discount === "number" ? discount : 0;

  // 3) Final total (after discount)
  const finalTotal =
    typeof total === "number" ? total : Math.max(0, gross - disc);

  // 4) Format for PayPal (must be string with 2 decimals)
  const amountValue = finalTotal.toFixed(2);
  const itemTotalValue = gross.toFixed(2);
  const discountValue = disc.toFixed(2);

  const res = await fetch(`${paypalBase}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: await paypalAuthHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          custom_id: siteUserEmail || "no-login-email",
          description: "Exam PDF Purchase",
          amount: {
            currency_code: "USD",
            value: amountValue, // 👈 customer will pay this (e.g. 44.00)
            breakdown: {
              item_total: {
                currency_code: "USD",
                value: itemTotalValue, // e.g. 55.00
              },
              // Only send discount if > 0, to avoid PayPal complaining
              ...(disc > 0 && {
                discount: {
                  currency_code: "USD",
                  value: discountValue, // e.g. 11.00
                },
              }),
            },
          },
          items: (items as Item[]).map((it) => ({
            name: it.title,
            sku: it.code || it.slug,
            unit_amount: {
              currency_code: "USD",
              value: Number(it.price).toFixed(2),
            },
            quantity: String(it.qty ?? 1),
          })),
        },
      ],
    }),
  });

  const data = await res.json();
  if (!res.ok) return NextResponse.json({ error: data }, { status: 400 });
  return NextResponse.json({ id: data.id });
}
