// app/api/auth/register/route.ts
export const runtime = "nodejs"; // nodemailer needs Node runtime

import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mail";
import { db } from "@/lib/db"; // <-- adjust path to your DB client

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase();

    if (!email) {
      return NextResponse.json(
        { ok: false, error: "Email is required" },
        { status: 400 }
      );
    }

    // 1) Create user..
    const user = await db.user.create({ data: { ...body, email } });

    // 2) Send admin notice + welcome mail (and WAIT for them)
    const results = await Promise.allSettled([
      sendMail({
        to: "support@examspilot.com",
        subject: "New user registered",
        html: `<p>New user: <b>${email}</b></p>`,
      }),
      sendMail({
        to: email,
        subject: "Welcome to Exams Pilot",
        html: `<p>Hi! Your account has been created for <b>${email}</b>.</p>`,
      }),
    ]);

    // Log any mail failures (won't break the API response)
    results.forEach((r) => {
      if (r.status === "rejected") console.error("Mail error:", r.reason);
    });

    return NextResponse.json({ ok: true, userId: user.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("Register error:", err);
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
