export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mail";
import { contactSupportTemplate, contactUserTemplate } from "@/lib/mail-templates";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();
    const website = String(body.website || "").trim(); // honeypot
    const loggedInEmail = String(body.loggedInEmail || "").trim() || null;

    if (website) return NextResponse.json({ ok: true }); // bot trap

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { ok: false, error: "All fields are required" },
        { status: 400 }
      );
    }

    // 1) Send to support inbox
    await sendMail({
      to: "support@examspilot.com",
      subject: `Contact • ${subject}`,
      html: contactSupportTemplate({ loggedInEmail, name, email, subject, message }),
      text: `Logged-in: ${loggedInEmail || "(not logged in)"}\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
      replyTo: `${name} <${email}>`,
    });

    // 2) Auto-acknowledge user (optional)
    await sendMail({
      to: email,
      subject: `We received your message: ${subject}`,
      text: `Hi ${name},

Thanks for contacting us. We’ve received your message and will reply soon.

Your message:
--------------------------------
${message}
--------------------------------

Regards,
Exams Pilot Support`,
      html: contactUserTemplate({ name, subject, message }),
      replyTo: `Exams Pilot Support <support@examspilot.com>`,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[contact] error:", err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
