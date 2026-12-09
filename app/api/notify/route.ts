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
    const body = await req.json();
    const { event, userEmail, userName } = body as {
      event: string;
      userEmail: string;
      userName?: string;
    };

    if (!event || !userEmail) {
      return NextResponse.json(
        { ok: false, error: "Missing event or userEmail" },
        { status: 400 }
      );
    }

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
