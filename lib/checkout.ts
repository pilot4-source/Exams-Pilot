import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export class CheckoutInputError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
    this.name = "CheckoutInputError";
  }
}

export type RequestedItem = {
  slug: string;
  vendorSlug?: string;
  quantity: number;
};

export type QuotedItem = {
  examId: string;
  slug: string;
  vendorSlug: string;
  code: string;
  title: string;
  quantity: number;
  unitAmountMinor: number;
};

export type CheckoutQuote = {
  currency: "USD";
  items: QuotedItem[];
  totalMinor: number;
};

export function parseRequestedItems(value: unknown): RequestedItem[] {
  if (!Array.isArray(value)) {
    throw new CheckoutInputError("Your cart must contain at least one exam.");
  }
  if (value.length === 0 || value.length > 20) {
    throw new CheckoutInputError("Your cart must contain between 1 and 20 exams.");
  }

  const seen = new Set<string>();
  const items = value.map((item): RequestedItem => {
    if (
      !isRecord(item) ||
      typeof item.slug !== "string" ||
      !/^[a-z0-9]+(?:[._/-][a-z0-9]+)*$/i.test(item.slug.trim()) ||
      (item.vendorSlug !== undefined &&
        (typeof item.vendorSlug !== "string" ||
          !/^[a-z0-9](?:[a-z0-9.+_-]*[a-z0-9])?$/i.test(item.vendorSlug.trim()))) ||
      typeof item.quantity !== "number" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 99
    ) {
      throw new CheckoutInputError("Your cart contains an invalid exam or quantity.");
    }

    const slug = item.slug.trim().toLowerCase();
    const vendorSlug =
      typeof item.vendorSlug === "string"
        ? item.vendorSlug.trim().toLowerCase()
        : undefined;
    const key = vendorSlug ? `${vendorSlug}/${slug}` : slug;
    if (seen.has(key)) {
      throw new CheckoutInputError("Your cart contains the same exam more than once.");
    }
    seen.add(key);
    return { slug, vendorSlug, quantity: item.quantity };
  });

  return items;
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new CheckoutInputError("The request body must be valid JSON.");
    }
    throw error;
  }
}

export async function createCheckoutQuote(items: RequestedItem[]): Promise<CheckoutQuote> {
  const supabase = createSupabaseAdminClient();

  // Case-insensitive slug match: cart slugs are lowercased, database slugs may not be.
  const slugFilter = [...new Set(items.map((item) => item.slug))]
    .map((slug) => `slug.ilike."${slug}"`)
    .join(",");

  const { data: exams, error: examsError } = await supabase
    .from("exams")
    .select("id,slug,vendor_id,exam_title,exam_name,exam_code,price")
    .or(slugFilter);

  if (examsError) {
    throw new Error("Unable to load the authoritative exam catalog.");
  }
  if (!exams?.length) {
    throw new CheckoutInputError("One or more exams are unavailable for purchase.", 409);
  }

  const vendorIds = [...new Set(exams.map((exam) => exam.vendor_id))];
  const { data: vendors, error: vendorsError } = await supabase
    .from("vendors")
    .select("id,slug")
    .in("id", vendorIds);

  if (vendorsError) {
    throw new Error("Unable to load exam vendor information.");
  }

  const vendorSlugs = new Map(vendors?.map((vendor) => [vendor.id, vendor.slug]) ?? []);
  const quotedItems = items.map((item): QuotedItem => {
    const matches = exams.filter((exam) => {
      if (exam.slug.toLowerCase() !== item.slug) return false;
      const vendorSlug = vendorSlugs.get(exam.vendor_id)?.toLowerCase();
      return !item.vendorSlug || vendorSlug === item.vendorSlug;
    });

    if (matches.length !== 1) {
      throw new CheckoutInputError(
        matches.length === 0
          ? "One or more exams are unavailable for purchase."
          : "This exam needs its vendor to be selected again before checkout.",
        409,
      );
    }

    const exam = matches[0];
    const vendorSlug = vendorSlugs.get(exam.vendor_id);
    const code = exam.exam_code?.trim();
    const title = exam.exam_title?.trim() || exam.exam_name?.trim();
    const unitAmountMinor = toMinorUnits(exam.price);

    if (!vendorSlug || !code || !title || unitAmountMinor === null || unitAmountMinor <= 0) {
      throw new Error(`Catalog price or display data is invalid for exam ${exam.id}.`);
    }

    return {
      examId: exam.id,
      slug: exam.slug,
      vendorSlug,
      code,
      title,
      quantity: item.quantity,
      unitAmountMinor,
    };
  });

  const totalMinor = quotedItems.reduce(
    (total, item) => total + item.unitAmountMinor * item.quantity,
    0,
  );
  if (!Number.isSafeInteger(totalMinor) || totalMinor <= 0) {
    throw new Error("The catalog total is outside the supported range.");
  }

  return { currency: "USD", items: quotedItems, totalMinor };
}

export function formatUsd(amountMinor: number): string {
  return (amountMinor / 100).toFixed(2);
}

function toMinorUnits(price: number | null): number | null {
  if (price === null || !Number.isFinite(price)) return null;
  const minorUnits = Math.round(price * 100);
  if (!Number.isSafeInteger(minorUnits) || Math.abs(price * 100 - minorUnits) > 0.000001) {
    return null;
  }
  return minorUnits;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}