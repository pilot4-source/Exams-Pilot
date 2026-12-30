import "server-only";

import { createHash } from "node:crypto";
import { formatUsd } from "@/lib/checkout";

export class PayPalApiError extends Error {
  constructor(
    message: string,
    readonly status = 502,
  ) {
    super(message);
    this.name = "PayPalApiError";
  }
}

export type PayPalConfig = {
  clientId: string;
  clientSecret: string;
  mode: "live" | "sandbox";
  apiBaseUrl: string;
};

export function getPayPalConfig(): PayPalConfig {
  const publicClientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID?.trim();
  const clientId = process.env.PAYPAL_CLIENT_ID?.trim();
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET?.trim();
  const mode = normalizeMode(process.env.PAYPAL_MODE);
  const environment = normalizeMode(process.env.PAYPAL_ENV);
  const enabled = isEnabled(process.env.NEXT_PUBLIC_ENABLE_PAYPAL);

  if (!enabled) {
    throw new PayPalApiError("PayPal checkout is disabled for this deployment.", 503);
  }
  if (!publicClientId || !clientId || !clientSecret) {
    throw new PayPalApiError("PayPal credentials are not fully configured.", 503);
  }
  if (publicClientId !== clientId) {
    throw new PayPalApiError("The public and server PayPal client IDs do not match.", 503);
  }
  if (!mode || !environment || mode !== environment) {
    throw new PayPalApiError("PAYPAL_MODE and PAYPAL_ENV must explicitly match.", 503);
  }
  if (process.env.NODE_ENV === "production" && mode !== "live") {
    throw new PayPalApiError("PayPal production checkout requires live mode.", 503);
  }

  return {
    clientId,
    clientSecret,
    mode,
    apiBaseUrl:
      mode === "live"
        ? "https://api-m.paypal.com"
        : "https://api-m.sandbox.paypal.com",
  };
}

export async function getPayPalAccessToken(config: PayPalConfig): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${config.apiBaseUrl}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      cache: "no-store",
    });
  } catch {
    throw new PayPalApiError("Unable to connect to PayPal.", 502);
  }

  const body = await readPayPalJson(response);
  if (!response.ok || !isRecord(body) || typeof body.access_token !== "string") {
    console.error("PayPal auth failed:", {
      apiBaseUrl: config.apiBaseUrl,
      clientIdPrefix: config.clientId.slice(0, 8),
      secretLength: config.clientSecret.length,
      status: response.status,
      body,
    });
    throw new PayPalApiError("PayPal authentication failed.", 502);
  }
  return body.access_token;
}

export async function createPayPalOrder(
  config: PayPalConfig,
  accessToken: string,
  order: {
    id: string;
    totalMinor: number;
    currency: string;
  },
): Promise<string> {
  const requestId = createHash("sha256").update(`create:${order.id}`).digest("hex").slice(0, 32);
  const body = await callPayPal(
    config,
    accessToken,
    "/v2/checkout/orders",
    requestId,
    {
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: order.id,
          invoice_id: order.id,
          amount: {
            currency_code: order.currency,
            value: formatUsd(order.totalMinor),
          },
        },
      ],
      application_context: {
        brand_name: "ExamsPilot",
        user_action: "PAY_NOW",
        shipping_preference: "NO_SHIPPING",
      },
    },
  );

  if (!isRecord(body) || typeof body.id !== "string" || !body.id) {
    throw new PayPalApiError("PayPal did not return an order ID.");
  }
  return body.id;
}

export async function capturePayPalOrder(
  config: PayPalConfig,
  accessToken: string,
  paypalOrderId: string,
  localOrderId: string,
): Promise<unknown> {
  const requestId = createHash("sha256").update(`capture:${localOrderId}`).digest("hex").slice(0, 32);
  return callPayPal(
    config,
    accessToken,
    `/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`,
    requestId,
    {},
  );
}

async function callPayPal(
  config: PayPalConfig,
  accessToken: string,
  path: string,
  requestId: string,
  body: Record<string, unknown>,
): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${config.apiBaseUrl}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": requestId,
        Prefer: "return=representation",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new PayPalApiError("Unable to connect to PayPal.", 502);
  }

  const data = await readPayPalJson(response);
  if (!response.ok) {
    throw new PayPalApiError("PayPal could not complete this payment request.", 502);
  }
  return data;
}

async function readPayPalJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new PayPalApiError("PayPal returned an invalid response.", 502);
  }
}

function normalizeMode(value: string | undefined): "live" | "sandbox" | null {
  const normalized = value?.trim().toLowerCase();
  if (normalized && ["live", "production", "prod"].includes(normalized)) return "live";
  if (normalized && ["sandbox", "test"].includes(normalized)) return "sandbox";
  return null;
}

function isEnabled(value: string | undefined): boolean {
  return ["true", "1", "yes", "enabled"].includes(value?.trim().toLowerCase() ?? "");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}