import { NextResponse } from "next/server";
import { paypalBase, paypalAuthHeader } from "@/lib/paypal";
import { supabaseAdmin } from "@/lib/supabase/admin";

type RequestItem = {
  vendorSlug?: unknown;
  slug?: unknown;
};

const cents = (value: number) => Math.round(value * 100);
const money = (value: number) => (value / 100).toFixed(2);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = typeof body.siteUserEmail === "string" ? body.siteUserEmail.trim().toLowerCase() : "";
    const couponInput = typeof body.coupon === "string" ? body.coupon.trim().toUpperCase() : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "A valid customer email is required. Please sign in again." }, { status: 400 });
    }

    if (couponInput && couponInput !== "SAVE20") {
      return NextResponse.json({ error: "This coupon code is not valid." }, { status: 400 });
    }

    const requested = body.items as RequestItem[];
    if (!Array.isArray(requested) || requested.length < 1 || requested.length > 30) {
      return NextResponse.json({ error: "Your cart is empty or contains too many items." }, { status: 400 });
    }

    const seen = new Set<string>();
    const verifiedItems: Array<{
      vendorSlug: string; slug: string; title: string; code: string;
      price: number; qty: number;
    }> = [];

    for (const item of requested) {
      if (
        typeof item?.vendorSlug !== "string" || !/^[a-z0-9-]{1,100}$/i.test(item.vendorSlug) ||
        typeof item?.slug !== "string" || !/^[a-z0-9-]{1,160}$/i.test(item.slug)
      ) {
        return NextResponse.json({ error: "Invalid cart item." }, { status: 400 });
      }

      const key = `${item.vendorSlug}|${item.slug}`;
      if (seen.has(key)) {
        return NextResponse.json({ error: "Duplicate cart item detected." }, { status: 400 });
      }
      seen.add(key);

      const { data: exam, error } = await supabaseAdmin
        .from("exams")
        .select("slug, exam_title, exam_code, price, vendors!inner(slug)")
        .eq("slug", item.slug)
        .eq("vendors.slug", item.vendorSlug)
        .maybeSingle();

      if (error) {
        console.error("Catalog lookup failed:", error.message);
        return NextResponse.json({ error: "Could not verify your cart. Please try again." }, { status: 500 });
      }

      if (!exam) {
        return NextResponse.json({ error: "An exam in your cart is no longer available." }, { status: 400 });
      }

      const price = Number(exam.price);
      if (!Number.isFinite(price) || price <= 0 || cents(price) <= 0) {
        return NextResponse.json({ error: "An exam has an invalid catalog price." }, { status: 400 });
      }

      verifiedItems.push({
        vendorSlug: item.vendorSlug,
        slug: exam.slug,
        title: String(exam.exam_title || exam.slug),
        code: String(exam.exam_code || exam.slug),
        price,
        qty: 1,
      });
    }

    const subtotalCents = verifiedItems.reduce((sum, item) => sum + cents(item.price), 0);
    const discountCents = couponInput === "SAVE20" ? Math.round(subtotalCents * 0.20) : 0;
    const totalCents = subtotalCents - discountCents;

    if (totalCents <= 0) {
      return NextResponse.json({ error: "Invalid order total." }, { status: 400 });
    }

    const purchaseUnit = {
      custom_id: email,
      description: "ExamsPilot Exam PDF Purchase",
      amount: {
        currency_code: "USD",
        value: money(totalCents),
        breakdown: {
          item_total: { currency_code: "USD", value: money(subtotalCents) },
          ...(discountCents > 0
            ? { discount: { currency_code: "USD", value: money(discountCents) } }
            : {}),
        },
      },
      items: verifiedItems.map(item => ({
        name: item.title.slice(0, 127),
        sku: item.code.slice(0, 127),
        unit_amount: { currency_code: "USD", value: money(cents(item.price)) },
        quantity: "1",
      })),
    };

    const paypalResponse = await fetch(`${paypalBase}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: await paypalAuthHeader(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ intent: "CAPTURE", purchase_units: [purchaseUnit] }),
    });

    const paypalData = await paypalResponse.json();
    if (!paypalResponse.ok || !paypalData?.id) {
      console.error("PayPal create order failed:", paypalData);
      return NextResponse.json({ error: "PayPal could not create the order. Please try again." }, { status: 502 });
    }

    const { error: insertError } = await supabaseAdmin.from("orders").insert({
      paypal_order_id: paypalData.id,
      customer_email: email,
      currency: "USD",
      subtotal: money(subtotalCents),
      discount: money(discountCents),
      total: money(totalCents),
      coupon: couponInput || null,
      status: "pending",
      items: verifiedItems,
    });

    if (insertError) {
      console.error("Pending order insert failed:", insertError.message);
      return NextResponse.json({ error: "Could not save your order. Please contact support before retrying payment." }, { status: 500 });
    }

    return NextResponse.json({ id: paypalData.id });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json({ error: "Unable to create payment order." }, { status: 500 });
  }
}