import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mail";

export async function GET() {
  try {
    const to = process.env.ADMIN_EMAIL || process.env.FROM_EMAIL!;
    const info = await sendMail({
      to,
      subject: "SMTP test from Next.js",
      text: "If you see this, SMTP works.",
    });
    return NextResponse.json({ ok: true, messageId: info.messageId });
  } catch (e: unknown) {
    console.error("SMTP error:", e);
    return NextResponse.json({ ok: false, error: String((e as Error)?.message || e) }, { status: 500 });
  }
}
