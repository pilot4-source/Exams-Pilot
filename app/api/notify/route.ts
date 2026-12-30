import { createClient } from "@supabase/supabase-js";
// app/api/notify/route.ts
export const runtime = "nodejs"; // nodemailer needs Node runtime

import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/lib/mail";
import {
  loginAdminTemplate,
  loginUserTemplate,
  registerAdminTemplate,
  registerUserTemplate,
} from "@/lib/mail-templates";

export async function POST(req: NextRequest) {
  try {
    // Sirf asli, abhi signup karne wale user ko ijazat
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!
    );
    const { data } = token
      ? await supabase.auth.getUser(token)
      : { data: { user: null } };
    const user = data.user;
    const body: { event?: unknown } = await req.json().catch(() => ({}));
    const event = body.event === "login" ? "login" : "signup";

    const isNew =
      user && Date.now() - new Date(user.created_at).getTime() < 5 * 60 * 1000;

    if (!user?.email || (event === "signup" && !isNew)) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const userEmail = user.email;
    const userName = String(user.user_metadata?.full_name || "").replace(/[<>&"']/g, "");

    // Check if SMTP is configured
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log("SMTP not configured, skipping notification");
      return NextResponse.json({ ok: true, message: "SMTP not configured" });
    }

    const adminEmail =
      process.env.ADMIN_EMAIL || process.env.FROM_EMAIL || process.env.SMTP_USER;

    if (!adminEmail) {
      return NextResponse.json(
        { ok: false, error: "No admin email configured" },
        { status: 500 }
      );
    }

    let adminHtml: string;
    let userHtml: string;
    let adminSubject: string;
    let userSubject: string;

    if (event === "signup") {
      adminSubject = "🎉 New User Registration — ExamsPilot";
      userSubject = "Welcome to ExamsPilot! Your account is ready 🎓";
      adminHtml = registerAdminTemplate(userEmail, userName || userEmail);
      userHtml = registerUserTemplate(userEmail, userName || "there");
    } else {
      // login
      adminSubject = "🔐 User Sign-In Alert — ExamsPilot";
      userSubject = "Sign-In Confirmed — ExamsPilot ✅";
      adminHtml = loginAdminTemplate(userEmail, userName);
      userHtml = loginUserTemplate(userEmail, userName);
    }

    // Send both emails concurrently; don't fail the response if one errors
    const results = await Promise.allSettled([
      // Email to admin
      sendMail({
        to: adminEmail,
        subject: adminSubject,
        html: adminHtml,
      }),
      // Email to user
      sendMail({
        to: userEmail,
        subject: userSubject,
        html: userHtml,
      }),
    ]);

    const [adminResult, userResult] = results;

    if (adminResult.status === "rejected") {
      console.error("Admin email failed:", adminResult.reason);
    }
    if (userResult.status === "rejected") {
      console.error("User email failed:", userResult.reason);
    }

    const adminId =
      adminResult.status === "fulfilled" ? adminResult.value.messageId : null;
    const userId =
      userResult.status === "fulfilled" ? userResult.value.messageId : null;

    console.log(
      `[notify] event=${event} email=${userEmail} adminMailId=${adminId} userMailId=${userId}`
    );

    return NextResponse.json({ ok: true, adminMailId: adminId, userMailId: userId });
  } catch (e) {
    console.error("Notify route error:", e);
    const errorMessage = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ ok: false, error: errorMessage }, { status: 500 });
  }
}
