// lib/mail-templates.ts
// Branded HTML email templates for ExamsPilot

const BRAND_COLOR = "#65be08";
const BRAND_DARK = "#229d13";
const SITE_URL = "https://examspilot.com";
const SUPPORT_EMAIL = "support@examspilot.com";

function baseWrapper(content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>ExamsPilot</title>
</head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:'Segoe UI',Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;padding:40px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 8px 40px rgba(0,0,0,0.10);">
        <!-- HEADER -->
        <tr>
          <td style="background:linear-gradient(135deg,${BRAND_DARK} 0%,${BRAND_COLOR} 100%);padding:32px 40px;text-align:center;">
            <div style="display:inline-block;background:rgba(255,255,255,0.18);border-radius:14px;padding:10px 24px;">
              <span style="color:#ffffff;font-size:22px;font-weight:800;letter-spacing:-0.5px;">✦ ExamsPilot</span>
            </div>
          </td>
        </tr>
        <!-- BODY -->
        <tr>
          <td style="padding:40px 40px 32px;">
            ${content}
          </td>
        </tr>
        <!-- FOOTER -->
        <tr>
          <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:24px 40px;text-align:center;">
            <p style="margin:0;color:#94a3b8;font-size:13px;">© ${new Date().getFullYear()} ExamsPilot &nbsp;·&nbsp; <a href="mailto:${SUPPORT_EMAIL}" style="color:${BRAND_DARK};text-decoration:none;">${SUPPORT_EMAIL}</a></p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function infoTable(rows: { label: string; value: string }[]): string {
  const rowsHtml = rows
    .map(
      (r, i) =>
        `<tr style="${i < rows.length - 1 ? "border-bottom:1px solid #e2e8f0;" : ""}">
          <td style="padding:12px 16px;color:#64748b;font-size:13px;font-weight:600;white-space:nowrap;vertical-align:top;">${r.label}</td>
          <td style="padding:12px 16px;color:#0f172a;font-size:14px;">${r.value}</td>
        </tr>`
    )
    .join("");
  return `<table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;border-collapse:collapse;">${rowsHtml}</table>`;
}

function alertBox(color: string, bg: string, border: string, text: string): string {
  return `<div style="margin-top:20px;padding:14px 18px;background:${bg};border-left:4px solid ${border};border-radius:8px;">
    <p style="margin:0;color:${color};font-size:13px;line-height:1.6;">${text}</p>
  </div>`;
}

function ctaButton(label: string, href: string): string {
  return `<div style="text-align:center;margin-top:32px;">
    <a href="${href}" style="display:inline-block;background:linear-gradient(135deg,${BRAND_DARK},${BRAND_COLOR});color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;padding:14px 36px;border-radius:12px;letter-spacing:-0.2px;">
      ${label} →
    </a>
  </div>`;
}

// ─────────────────────────────────────────────
//  ADMIN: User signed in
// ─────────────────────────────────────────────
export function loginAdminTemplate(userEmail: string, userName?: string): string {
  const time = new Date().toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" });
  const content = `
    <h2 style="margin:0 0 6px;color:#0f172a;font-size:22px;font-weight:800;">🔐 User Sign-In Alert</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">A user just signed in to ExamsPilot. Here are the details:</p>
    ${infoTable([
      { label: "👤 Name", value: userName || "<em style='color:#94a3b8;'>Not provided</em>" },
      { label: "📧 Email", value: userEmail },
      { label: "🕐 Time", value: time },
    ])}
    ${alertBox("#065f46", "#ecfdf5", BRAND_COLOR, "This is an automated sign-in notification. No action is required unless this activity appears suspicious.")}
  `;
  return baseWrapper(content);
}

// ─────────────────────────────────────────────
//  USER: Login confirmation
// ─────────────────────────────────────────────
export function loginUserTemplate(userEmail: string, userName?: string): string {
  const time = new Date().toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" });
  const content = `
    <h2 style="margin:0 0 6px;color:#0f172a;font-size:22px;font-weight:800;">✅ Sign-In Successful</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">Hi <strong>${userName || "there"}</strong>, you've successfully signed in to your ExamsPilot account.</p>
    ${infoTable([
      { label: "📧 Account", value: userEmail },
      { label: "🕐 Signed In At", value: time },
    ])}
    ${alertBox(
      "#9a3412",
      "#fff7ed",
      "#f97316",
      `⚠️ Wasn't you? Contact us immediately at <a href="mailto:${SUPPORT_EMAIL}" style="color:${BRAND_DARK};font-weight:700;">${SUPPORT_EMAIL}</a>`
    )}
    ${ctaButton("Go to Dashboard", SITE_URL)}
  `;
  return baseWrapper(content);
}

// ─────────────────────────────────────────────
//  ADMIN: New user registered
// ─────────────────────────────────────────────
export function registerAdminTemplate(userEmail: string, userName: string): string {
  const time = new Date().toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" });
  const content = `
    <h2 style="margin:0 0 6px;color:#0f172a;font-size:22px;font-weight:800;">🎉 New User Registration</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">A new user has created an account on ExamsPilot. Here are their details:</p>
    ${infoTable([
      { label: "👤 Full Name", value: userName },
      { label: "📧 Email", value: userEmail },
      { label: "🕐 Registered At", value: time },
    ])}
    ${alertBox("#065f46", "#ecfdf5", BRAND_COLOR, "Your platform just gained a new member! Review their account in the admin dashboard if needed.")}
  `;
  return baseWrapper(content);
}

// ─────────────────────────────────────────────
//  USER: Welcome email after registration
// ─────────────────────────────────────────────
export function registerUserTemplate(userEmail: string, userName: string): string {
  const content = `
    <h2 style="margin:0 0 6px;color:#0f172a;font-size:22px;font-weight:800;">🎓 Welcome to ExamsPilot!</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">
      Hi <strong>${userName}</strong>, your account has been created successfully. You're all set to start your certification journey!
    </p>

    <div style="background:linear-gradient(135deg,#ecfdf5,#f0fdf4);border:1px solid #bbf7d0;border-radius:16px;padding:28px;text-align:center;margin-bottom:28px;">
      <div style="font-size:44px;margin-bottom:10px;">✦</div>
      <p style="margin:0;color:${BRAND_DARK};font-size:16px;font-weight:700;">Account Activated</p>
      <p style="margin:8px 0 0;color:#065f46;font-size:14px;">📧 <strong>${userEmail}</strong></p>
    </div>

    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td style="padding:0 6px 0 0;width:33%;">
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px;text-align:center;">
            <div style="font-size:28px;">📚</div>
            <p style="margin:10px 0 0;color:#0f172a;font-size:13px;font-weight:700;">Browse Exams</p>
          </div>
        </td>
        <td style="padding:0 6px;width:33%;">
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px;text-align:center;">
            <div style="font-size:28px;">🏆</div>
            <p style="margin:10px 0 0;color:#0f172a;font-size:13px;font-weight:700;">Track Progress</p>
          </div>
        </td>
        <td style="padding:0 0 0 6px;width:33%;">
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:18px;text-align:center;">
            <div style="font-size:28px;">🎯</div>
            <p style="margin:10px 0 0;color:#0f172a;font-size:13px;font-weight:700;">Get Certified</p>
          </div>
        </td>
      </tr>
    </table>

    ${ctaButton("Start Learning Now", SITE_URL)}

    <p style="margin:24px 0 0;text-align:center;color:#94a3b8;font-size:13px;">
      Questions? Email us at <a href="mailto:${SUPPORT_EMAIL}" style="color:${BRAND_DARK};">${SUPPORT_EMAIL}</a>
    </p>
  `;
  return baseWrapper(content);
}

// ─────────────────────────────────────────────
//  USER: Password reset code
// ─────────────────────────────────────────────
export function passwordResetTemplate(userEmail: string, userName: string, code: string): string {
  const content = `
    <h2 style="margin:0 0 6px;color:#0f172a;font-size:22px;font-weight:800;">🔑 Password Reset Code</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">
      Hi <strong>${userName || "there"}</strong>, we received a request to reset your password. Use the code below to continue.
    </p>

    <div style="background:linear-gradient(135deg,#ecfdf5,#f0fdf4);border:2px dashed ${BRAND_COLOR};border-radius:18px;padding:36px 24px;text-align:center;margin-bottom:24px;">
      <p style="margin:0 0 12px;color:#64748b;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Your One-Time Code</p>
      <div style="font-size:52px;font-weight:900;letter-spacing:14px;color:${BRAND_DARK};font-family:'Courier New',monospace;line-height:1;">${code}</div>
      <div style="margin:16px auto 0;display:inline-block;background:#fff3cd;border-radius:8px;padding:6px 14px;">
        <p style="margin:0;color:#856404;font-size:12px;font-weight:600;">⏱ Expires in 10 minutes</p>
      </div>
    </div>

    ${infoTable([
      { label: "📧 Account", value: userEmail },
    ])}

    ${alertBox(
      "#9a3412",
      "#fff7ed",
      "#f97316",
      `⚠️ Did not request this? Ignore this email — your password will not change. If you're concerned, contact us at <a href="mailto:${SUPPORT_EMAIL}" style="color:${BRAND_DARK};font-weight:700;">${SUPPORT_EMAIL}</a>`
    )}
  `;
  return baseWrapper(content);
}

// ─────────────────────────────────────────────
//  ADMIN: Password reset requested
// ─────────────────────────────────────────────
export function passwordResetAdminTemplate(userEmail: string): string {
  const time = new Date().toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" });
  const content = `
    <h2 style="margin:0 0 6px;color:#0f172a;font-size:22px;font-weight:800;">🔄 Password Reset Requested</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">A user has requested a password reset on ExamsPilot.</p>
    ${infoTable([
      { label: "📧 Email", value: userEmail },
      { label: "🕐 Time", value: time },
    ])}
    ${alertBox("#065f46", "#ecfdf5", BRAND_COLOR, "A reset code has been sent to this user. Monitor for any suspicious activity.")}
  `;
  return baseWrapper(content);
}

// ─────────────────────────────────────────────
//  USER: Password changed confirmation
// ─────────────────────────────────────────────
export function passwordChangedUserTemplate(userEmail: string, userName?: string): string {
  const time = new Date().toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" });
  const content = `
    <h2 style="margin:0 0 6px;color:#0f172a;font-size:22px;font-weight:800;">🛡️ Password Changed Successfully</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">
      Hi <strong>${userName || "there"}</strong>, your ExamsPilot password has been changed successfully.
    </p>
    ${infoTable([
      { label: "📧 Account", value: userEmail },
      { label: "🕐 Changed At", value: time },
    ])}
    ${alertBox(
      "#9a3412",
      "#fff7ed",
      "#f97316",
      `⚠️ If you did not make this change, contact us immediately at <a href="mailto:${SUPPORT_EMAIL}" style="color:${BRAND_DARK};font-weight:700;">${SUPPORT_EMAIL}</a>`
    )}
    ${ctaButton("Sign In Now", `${SITE_URL}/login`)}
  `;
  return baseWrapper(content);
}

// ─────────────────────────────────────────────
//  ADMIN: Password changed notification
// ─────────────────────────────────────────────
export function passwordChangedAdminTemplate(userEmail: string): string {
  const time = new Date().toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" });
  const content = `
    <h2 style="margin:0 0 6px;color:#0f172a;font-size:22px;font-weight:800;">🔐 User Password Changed</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">A user has successfully changed their password on ExamsPilot.</p>
    ${infoTable([
      { label: "📧 Email", value: userEmail },
      { label: "🕐 Time", value: time },
    ])}
  `;
  return baseWrapper(content);
}

// ─────────────────────────────────────────────
//  ADMIN: Contact form submitted
// ─────────────────────────────────────────────
export function contactSupportTemplate(opts: {
  loggedInEmail?: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
}): string {
  const { loggedInEmail, name, email, subject, message } = opts;
  const time = new Date().toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" });
  const content = `
    <h2 style="margin:0 0 6px;color:#0f172a;font-size:22px;font-weight:800;">📬 New Contact Message</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">A new message was submitted via the contact form on ExamsPilot.</p>
    ${infoTable([
      { label: "👤 Name", value: name },
      { label: "📧 Email", value: email },
      { label: "🔑 Account", value: loggedInEmail || "<em style='color:#94a3b8;'>Guest</em>" },
      { label: "📝 Subject", value: subject },
      { label: "🕐 Time", value: time },
    ])}
    
    <div style="margin-top:24px;">
      <h3 style="margin:0 0 12px;color:#0f172a;font-size:16px;font-weight:700;">Message Content:</h3>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
        <pre style="margin:0;color:#334155;font-size:14px;line-height:1.6;font-family:inherit;white-space:pre-wrap;">${message}</pre>
      </div>
    </div>
  `;
  return baseWrapper(content);
}

// ─────────────────────────────────────────────
//  USER: Contact form received
// ─────────────────────────────────────────────
export function contactUserTemplate(opts: {
  name: string;
  subject: string;
  message: string;
}): string {
  const { name, subject, message } = opts;
  const content = `
    <h2 style="margin:0 0 6px;color:#0f172a;font-size:22px;font-weight:800;">👋 Message Received</h2>
    <p style="margin:0 0 24px;color:#64748b;font-size:15px;line-height:1.6;">Hi <strong>${name}</strong>, thanks for reaching out to ExamsPilot! We have received your message and our team will get back to you shortly.</p>
    
    <div style="margin-top:24px;">
      <h3 style="margin:0 0 12px;color:#0f172a;font-size:16px;font-weight:700;">Your Message (${subject}):</h3>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
        <pre style="margin:0;color:#334155;font-size:14px;line-height:1.6;font-family:inherit;white-space:pre-wrap;">${message}</pre>
      </div>
    </div>
  `;
  return baseWrapper(content);
}

// Legacy (kept for compatibility)
export function loginNotificationTemplate(email: string) {
  return loginAdminTemplate(email);
}
