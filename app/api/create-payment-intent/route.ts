


export const runtime = "nodejs";

import { NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: Request) {
  try {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { error: "Server misconfigured: STRIPE_SECRET_KEY is missing" },
        { status: 500 }
      );
    }

    const stripe = new Stripe(secretKey, { apiVersion: '2025-09-30.clover' });

    const body = await req.json();
    const amount = Number(body.amount); // cents
    const email = String(body.email || "");
    const name = String(body.name || "");
    const examTitle = String(body.examTitle || "");  // ⬅️ from your checkout form
    const examCode  = String(body.examCode  || "");
    const userLogin = String(body.userLogin || email);

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const pi = await stripe.paymentIntents.create({
      amount,
      currency: "usd",
      automatic_payment_methods: { enabled: true },
      metadata: { 
        email,
         name,
        examTitle,
      examCode,
    userLogin:email,
  }, // helps later
      receipt_email: email || undefined,
    });

    return NextResponse.json({ clientSecret: pi.client_secret, id: pi.id })

  }catch (e: unknown) {
    console.error('PI error', e)
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Payment failed' }, { status: 500 })
  } 
}



