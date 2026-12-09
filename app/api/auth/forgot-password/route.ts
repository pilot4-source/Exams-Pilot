// app/api/auth/forgot-password/route.ts
// Generates a 6-digit reset code, stores it server-side (in-memory, 10 min TTL),
// then sends it to the requested email address.
export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/lib/mail";
import { passwordResetTemplate, passwordResetAdminTemplate } from "@/lib/mail-templates";

// In-memory store:  email → { code, expiresAt }
// (resets on server restart, which is fine for a short-lived code)
type ResetEntry = { code: string; expiresAt: number };
const resetStore = new Map<string, ResetEntry>();

export function getResetStore() {
  return resetStore;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "")
      .trim()
      .toLowerCase();
    const name = String(body?.name ?? "").trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, error: "A valid email address is required." },
        { status: 400 }
      );
    }

    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      return NextResponse.json(
        { ok: false, error: "Email service is not configured." },
        { status: 503 }
      );
    }

    // Generate a 6-digit numeric code
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    // Store (overwrites any previous code for this email)
    resetStore.set(email, { code, expiresAt });

    const adminEmail =
      process.env.ADMIN_EMAIL || process.env.FROM_EMAIL || process.env.SMTP_USER!;

    // Send both emails concurrently
    const results = await Promise.allSettled([
      sendMail({
        to: email,
        subject: "🔑 Your ExamsPilot Password Reset Code",
        html: passwordResetTemplate(email, name || "there", code),
      }),
      sendMail({
        to: adminEmail,
        subject: "🔄 Password Reset Requested — ExamsPilot",
        html: passwordResetAdminTemplate(email),
      }),
    ]);

    const [userResult, adminResult] = results;

    if (userResult.status === "rejected") {
      console.error("Password reset email to user failed:", userResult.reason);
      // Clean up stored code so user isn't confused
      resetStore.delete(email);
      return NextResponse.json(
        { ok: false, error: "Failed to send reset email. Please try again." },
        { status: 500 }
      );
    }

    if (adminResult.status === "rejected") {
      console.warn("Password reset admin notification failed:", adminResult.reason);
      // Non-critical — don't fail the request
    }

    console.log(`[forgot-password] code sent to ${email}`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Forgot-password error:", e);
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Unknown error" },
      { status: 500 }
    );
  }
}
