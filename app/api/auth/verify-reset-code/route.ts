// app/api/auth/verify-reset-code/route.ts
// Verifies the 6-digit reset code from the forgot-password flow.
// Also handles optional password-changed notifications after a successful reset.
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/lib/mail";
import {
  passwordChangedUserTemplate,
  passwordChangedAdminTemplate,
} from "@/lib/mail-templates";
import { getResetStore } from "@/app/api/auth/forgot-password/route";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "")
      .trim()
      .toLowerCase();
    const code = String(body?.code ?? "").trim();
    // If the client passes `confirmed: true`, we also send password-changed notifications
    const confirmed = Boolean(body?.confirmed);
    const userName = String(body?.name ?? "").trim();

    if (!email || !code) {
      return NextResponse.json(
        { ok: false, error: "Email and code are required." },
        { status: 400 }
      );
    }

    const resetStore = getResetStore();
    const entry = resetStore.get(email);

    if (!entry) {
      return NextResponse.json(
        { ok: false, error: "No reset code found for this email. Please request a new one." },
        { status: 400 }
      );
    }

    if (Date.now() > entry.expiresAt) {
      resetStore.delete(email);
      return NextResponse.json(
        { ok: false, error: "Reset code has expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (entry.code !== code) {
      return NextResponse.json(
        { ok: false, error: "Invalid reset code. Please check your email and try again." },
        { status: 400 }
      );
    }

    // Code is valid — if the client is confirming the actual reset, clean up and send notifications
    if (confirmed) {
      resetStore.delete(email);

      // Send password-changed notifications (best-effort, don't fail the response)
      const adminEmail =
        process.env.ADMIN_EMAIL || process.env.FROM_EMAIL || process.env.SMTP_USER;

      if (adminEmail) {
        await Promise.allSettled([
          sendMail({
            to: email,
            subject: "🛡️ Your ExamsPilot Password Has Been Changed",
            html: passwordChangedUserTemplate(email, userName || undefined),
          }),
          sendMail({
            to: adminEmail,
            subject: "🔐 User Password Changed — ExamsPilot",
            html: passwordChangedAdminTemplate(email),
          }),
        ]);
      }

      console.log(`[verify-reset-code] password changed for ${email}`);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Verify-reset-code error:", e);
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Unknown error" },
      { status: 500 }
    );
  }
}
