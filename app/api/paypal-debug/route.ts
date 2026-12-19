import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

async function testPayPal(base: string, id: string, secret: string) {
  const basic = Buffer.from(`${id}:${secret}`).toString("base64");
  const r = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  const text = await r.text();
  try {
    const parsed = JSON.parse(text);
    return {
      status: r.status,
      error: r.ok ? null : (parsed.error ?? null),
      errorDescription: r.ok ? null : (parsed.error_description ?? null),
      appId: r.ok ? (parsed.app_id ?? null) : null,
    };
  } catch {
    return { status: r.status, error: text.slice(0, 120) };
  }
}

export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get("key") !== "ep-debug-2026") {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const rawId = process.env.PAYPAL_CLIENT_ID ?? "";
  const rawPublicId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ?? "";
  const rawSecret = process.env.PAYPAL_CLIENT_SECRET ?? "";
  const id = rawId.trim();
  const secret = rawSecret.trim();

  const [live, sandbox] = await Promise.all([
    testPayPal("https://api-m.paypal.com", id, secret),
    testPayPal("https://api-m.sandbox.paypal.com", id, secret),
  ]);

  return NextResponse.json({
    checkedAt: new Date().toISOString(),
    PAYPAL_ENV: process.env.PAYPAL_ENV ?? null,
    PAYPAL_MODE: process.env.PAYPAL_MODE ?? null,
    NEXT_PUBLIC_ENABLE_PAYPAL: process.env.NEXT_PUBLIC_ENABLE_PAYPAL ?? null,
    idPrefix: id.slice(0, 8),
    idLength: rawId.length,
    idHasExtraSpace: rawId !== id,
    idHasQuotes: /^["']|["']$/.test(id),
    browserIdMatchesServerId: rawPublicId.trim() === id,
    secretLength: rawSecret.length,
    secretHasExtraSpace: rawSecret !== secret,
    secretHasQuotes: /^["']|["']$/.test(secret),
    live,
    sandbox,
  });
}