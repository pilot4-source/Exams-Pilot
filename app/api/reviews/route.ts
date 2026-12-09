import type { NextRequest } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  try {
    const { examId, examCode, examTitle, name, email, review, rating } = await req.json();

    if (!examId || !name || !email || !review) {
      return new Response(JSON.stringify({ ok: false, error: "Missing fields" }), { status: 400 });
    }

    // SMTP transporter (Gmail example: use an App Password)
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const to = process.env.REVIEWS_TO_EMAIL || process.env.SMTP_USER!;
    const subject = `New Review for ${examCode} – ${examTitle}`;
    const text = [
      `Exam: ${examTitle} (${examCode})`,
      `Exam ID/Slug: ${examId}`,
      `Rating: ${rating} stars`,
      `Name: ${name}`,
      `Email: ${email}`,
      `---`,
      review,
    ].join("\n");

    await transporter.sendMail({
      from: `"ExamsPilot Reviews" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
    });

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({ ok: false }), { status: 500 });
  }
}
