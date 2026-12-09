// lib/mail.ts
import nodemailer from "nodemailer";

export type MailOptions = {
  to: string;
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
};

// --- SMTP configuration from environment variables ---
const host = process.env.SMTP_HOST!;
const port = Number(process.env.SMTP_PORT || 465);

// Strip accidental surrounding quotes (e.g. if .env has SMTP_PASS="abc")
function stripQuotes(v: string | undefined): string {
  if (!v) return "";
  return v.replace(/^["']|["']$/g, "");
}

const user = stripQuotes(process.env.SMTP_USER);
const pass = stripQuotes(process.env.SMTP_PASS);
const from = stripQuotes(process.env.FROM_EMAIL) || user;

// --- Create transporter ---
// port 465 → implicit SSL (secure: true, NO requireTLS)
// port 587 → STARTTLS  (secure: false, requireTLS: true)
const isSSL = port === 465;

const transporter = nodemailer.createTransport({
  host,
  port,
  secure: isSSL,
  ...(isSSL ? {} : { requireTLS: true }),
  auth: { user, pass },
  tls: {
    // Allow self-signed certs on private mail servers
    rejectUnauthorized: false,
  },
});

// --- Reusable sendMail function ---
export async function sendMail(opts: MailOptions) {
  const info = await transporter.sendMail({
    from: `Exams Pilot <${from}>`,
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
    replyTo: opts.replyTo,
  });

  return info;
}
