export const paypalBase =
  process.env.PAYPAL_ENV === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

export async function paypalAuthHeader() {
  const id =
    process.env.PAYPAL_CLIENT_ID || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID!;
  const secret =
    process.env.PAYPAL_CLIENT_SECRET || process.env.PAYPAL_SECRET!;

  const basic = Buffer.from(`${id}:${secret}`).toString("base64");

  // 1️⃣ Get Bearer token
  const tokenRes = await fetch(`${paypalBase}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!tokenRes.ok) {
    throw new Error("Failed to fetch PayPal access token");
  }

  const { access_token } = await tokenRes.json();

  // 2️⃣ Return Bearer header
  return `Bearer ${access_token}`;
}
