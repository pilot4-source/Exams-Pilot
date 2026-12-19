import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get("key") !== "ep-debug-2026") {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  const env = process.env.PAYPAL_ENV ?? null;
  const mode = process.env.PAYPAL_MODE ?? null;
  const enabled = process.env.NEXT_PUBLIC_ENABLE_PAYPAL ?? null;
  const id = process.env.PAYPAL_CLIENT_ID ?? "";
  const publicId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ?? "";
  const secret = process.env.PAYPAL_CLIENT_SECRET ?? "";

  const cleanEnv = (env ?? "").trim().toLowerCase();
  const base = ["live", "production", "prod"].includes(cleanEnv)
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

  const info = {
    PAYPAL_ENV: env,
    PAYPAL_MODE: mode,
    NEXT_PUBLIC_ENABLE_PAYPAL: enabled,
    paypalApiUsed: base,
    idPrefix: id.trim().slice(0, 8),
    idLength: id.length,
    idHasExtraSpace: id !== id.trim(),
    idHasQuotes: /^["']|["']$/.test(id.trim()),
    publicIdLength: publicId.length,
    browserIdMatchesServerId: publicId.trim() === id.trim(),
    secretLength: secret.length,
    secretHasExtraSpace: secret !== secret.trim(),
    secretHasQuotes: /^["']|["']$/.test(secret.trim()),
  };

  try {
    const basic = Buffer.from(`${id.trim()}:${secret.trim()}`).toString("base64");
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
    let err: string | null = null;
    let errDesc: string | null = null;
    try {
      const parsed = JSON.parse(text);
      err = parsed.error ?? null;
      errDesc = parsed.error_description ?? null;
    } catch {
      err = text.slice(0, 120);
    }
    return NextResponse.json({
      ...info,
      tokenStatus: r.status,
      tokenError: r.ok ? null : err,
      tokenErrorDescription: r.ok ? null : errDesc,
    });
  } catch (e) {
    return NextResponse.json({
      ...info,
      fetchError: e instanceof Error ? e.message : String(e),
    });
  }
}