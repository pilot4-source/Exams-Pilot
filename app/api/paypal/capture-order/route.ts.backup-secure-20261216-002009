// app/api/paypal/capture-order/route.ts
import { NextResponse } from "next/server";
import { paypalBase, paypalAuthHeader } from "@/lib/paypal";
import { sendMail } from "@/lib/mail";

export async function POST(req: Request) {
  try {
    const { orderID, siteUserEmail, items = [] } = await req.json();

    const res = await fetch(`${paypalBase}/v2/checkout/orders/${orderID}/capture`, {
      method: "POST",
      headers: {
        Authorization: await paypalAuthHeader(),
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();
    const success = res.ok && data?.status === "COMPLETED";

    if (success) {
      const pu = data?.purchase_units?.[0];
      const capture = pu?.payments?.captures?.[0];

      const payerEmail: string | undefined = data?.payer?.email_address;
      const amount = capture?.amount?.value ?? "0.00";
      const currency = capture?.amount?.currency_code ?? "USD";
      
      let itemsHtml = "";
      if (items && items.length > 0) {
        itemsHtml = items.map((item: any) => 
          `<li><b>${item.code ? item.code + " - " : ""}${item.title}</b>: ${currency} ${item.price}</li>`
        ).join("");
      } else {
        itemsHtml = `<li>Exam PDF Purchase</li>`;
      }

      // 👇 Try to get login email from custom_id first
      const loginEmailFromOrder: string | undefined = pu?.custom_id;
      const loginEmail =
        loginEmailFromOrder || siteUserEmail || payerEmail || process.env.ADMIN_EMAIL!;

      // Send customer confirmation to login email (real email)
      await sendMail({
        to: loginEmail,
        subject: "Your ExamsPilot Payment is Confirmed",
        html: `
          <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #65be08; padding: 20px; text-align: center;">
              <h2 style="color: white; margin: 0;">Payment Confirmation</h2>
            </div>
            <div style="padding: 20px;">
              <p>Hello,</p>
              <p>Thank you for your purchase from ExamsPilot! Your payment has been successfully processed.</p>
              
              <h3 style="border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; color: #1e293b;">Order Details</h3>
              <p><b>Order ID:</b> ${orderID}</p>
              <ul style="padding-left: 20px;">
                ${itemsHtml}
              </ul>
              <p><b>Total Amount Paid:</b> ${currency} ${amount}</p>
              
              <div style="background-color: #f8fafc; padding: 15px; border-left: 4px solid #65be08; margin-top: 20px;">
                <p style="margin: 0;"><b>What's Next?</b><br/>
                Our team is preparing your files. You will receive your exam PDF materials in this email inbox <b>within 24 hours</b>.</p>
              </div>
              
              <p style="margin-top: 20px;">If you have any questions, please contact our support team at support@examspilot.com.</p>
              <p>Best regards,<br/>The ExamsPilot Team</p>
            </div>
          </div>
        `,
      });

      // Admin notification includes both PayPal email and login email
      await sendMail({
        to: process.env.ADMIN_EMAIL!,
        subject: `New Purchase Received – Order ${orderID}`,
        html: `
          <div style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
            <h2 style="color: #65be08;">New Payment Captured</h2>
            <p><b>Order ID:</b> ${orderID}</p>
            <p><b>Total Amount:</b> ${currency} ${amount}</p>
            <p><b>Buyer Name:</b> ${data?.payer?.name?.given_name ?? ""} ${data?.payer?.name?.surname ?? ""}</p>
            <p><b>PayPal Email:</b> ${payerEmail ?? "N/A"}</p>
            <p><b>Customer Login Email:</b> ${loginEmailFromOrder || siteUserEmail || "N/A"}</p>
            
            <h3 style="border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; margin-top: 20px;">Purchased Items:</h3>
            <ul>
              ${itemsHtml}
            </ul>
            
            <p style="margin-top: 20px; color: #e11d48; font-weight: bold;">Action Required: Please send the PDF materials to the customer's login email within 24 hours.</p>
          </div>
        `,
      });
    }

    return NextResponse.json({ success, data }, { status: success ? 200 : 400 });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e ?? "Unknown error");
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
