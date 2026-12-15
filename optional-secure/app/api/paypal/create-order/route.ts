// OPTIONAL (tavsiya shuda): price server par Supabase se dobara nikalta hai,
// taake koi browser mein amount badal kar kam paisay na de sake.
// Lagane ke liye isay app/api/paypal/create-order/route.ts par copy karein.
import { NextResponse } from "next/server";
import { paypalBase, paypalAuthHeader } from "@/lib/paypal";
import { supabasePublic } from "@/lib/supabase/public";

type CartItem = { slug: string; code?: string };

// Coupons server par tay hote hain (browser ki bheji hui discount maani nahi jaati)
const COUPONS: Record<string, number> = { SAVE20: 0.2 };

const toCents = (n: number) => Math.round(n * 100);
const fromCents = (c: number) => (c / 100).toFixed(2);

export async function POST(req: Request) {
  try {
    const { items = [], siteUserEmail, coupon } = await req.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const lines: { name: string; sku: string; cents: number }[] = [];
    const seen = new Set<string>();

    for (const it of items as CartItem[]) {
      const key = `${it.slug}|${it.code ?? ""}`;
      if (!it.slug || seen.has(key)) continue;
      seen.add(key);

      let q = supabasePublic
        .from("exams")
        .select("slug,exam_code,exam_title,price")
        .eq("slug", it.slug);
      if (it.code) q = q.eq("exam_code", it.code);

      const { data } = await q.limit(1);
      const row = data?.[0];
      if (!row) {
        return NextResponse.json({ error: `Exam not found: ${it.slug}` }, { status: 400 });
      }

      lines.push({
        name: String(row.exam_title).slice(0, 127),
        sku: String(row.exam_code || row.slug).slice(0, 127),
        cents: toCents(Number(row.price ?? 0)),
      });
    }

    if (lines.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const grossCents = lines.reduce((s, l) => s + l.cents, 0);
    const pct = COUPONS[String(coupon ?? "").trim().toUpperCase()] ?? 0;
    const discCents = Math.round(grossCents * pct);
    const totalCents = Math.max(0, grossCents - discCents);

    if (totalCents <= 0) {
      return NextResponse.json({ error: "Invalid total" }, { status: 400 });
    }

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
            custom_id: String(siteUserEmail || "no-login-email").slice(0, 255),
            description: "Exam PDF Purchase",
            amount: {
              currency_code: "USD",
              value: fromCents(totalCents),
              breakdown: {
                item_total: { currency_code: "USD", value: fromCents(grossCents) },
                ...(discCents > 0 && {
                  discount: { currency_code: "USD", value: fromCents(discCents) },
                }),
              },
            },
            items: lines.map((l) => ({
              name: l.name,
              sku: l.sku,
              unit_amount: { currency_code: "USD", value: fromCents(l.cents) },
              quantity: "1",
            })),
          },
        ],
      }),
    });

    const data = await res.json();
    if (!res.ok) return NextResponse.json({ error: data }, { status: 400 });
    return NextResponse.json({ id: data.id });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e ?? "Unknown error");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
