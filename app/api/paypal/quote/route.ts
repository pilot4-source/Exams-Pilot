import {
  CheckoutInputError,
  createCheckoutQuote,
  parseRequestedItems,
  readJsonBody,
} from "@/lib/checkout";
import { getVerifiedSupabaseUser } from "@/lib/supabase/auth";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Request origin was not accepted." }, { status: 403 });
  }

  const user = await getVerifiedSupabaseUser();
  if (!user) {
    return Response.json({ error: "Sign in with a verified email before checkout." }, { status: 401 });
  }

  try {
    const body = await readJsonBody(request);
    if (!isRecord(body)) {
      throw new CheckoutInputError("A valid cart is required.");
    }

    const items = parseRequestedItems(body.items);
    const quote = await createCheckoutQuote(items);
    return Response.json(
      {
        currency: quote.currency,
        totalMinor: quote.totalMinor,
        items: quote.items.map((item) => ({
          slug: item.slug,
          vendorSlug: item.vendorSlug,
          code: item.code,
          title: item.title,
          quantity: item.quantity,
          unitAmountMinor: item.unitAmountMinor,
        })),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof CheckoutInputError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
