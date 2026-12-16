import { getVerifiedSupabaseUser } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET(
  _request: Request,
  context: { params: Promise<{ vendor: string; code: string }> },
) {
  const user = await getVerifiedSupabaseUser();
  if (!user) {
    return Response.json({ hasAccess: false }, { status: 401 });
  }

  const { vendor, code } = await context.params;
  if (
    !/^[a-z0-9](?:[a-z0-9.+_-]*[a-z0-9])?$/i.test(vendor.trim()) ||
    !/^[a-z0-9][a-z0-9._-]{0,63}$/i.test(code)
  ) {
    return Response.json({ error: "A valid exam is required." }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: vendorRecord, error: vendorError } = await supabase
    .from("vendors")
    .select("id,slug")
    .eq("slug", vendor.trim().toLowerCase())
    .maybeSingle();

  if (vendorError) {
    console.error("Could not resolve exam vendor.", vendorError.message);
    return Response.json({ error: "Exam access could not be verified." }, { status: 503 });
  }
  if (!vendorRecord) {
    return Response.json({ hasAccess: false }, { status: 404 });
  }

  const { data: exam, error: examError } = await supabase
    .from("exams")
    .select("id,exam_code")
    .eq("vendor_id", vendorRecord.id)
    .eq("exam_code", code.toUpperCase())
    .maybeSingle();

  if (examError) {
    console.error("Could not resolve exam for access verification.", examError.message);
    return Response.json({ error: "Exam access could not be verified." }, { status: 503 });
  }
  if (!exam) {
    return Response.json({ hasAccess: false }, { status: 404 });
  }

  const { data: entitlement, error: entitlementError } = await supabase
    .from("exam_entitlements")
    .select("id,granted_at")
    .eq("user_id", user.id)
    .eq("exam_id", exam.id)
    .maybeSingle();

  if (entitlementError) {
    console.error("Could not load the exam entitlement.", entitlementError.message);
    return Response.json({ error: "Exam access could not be verified." }, { status: 503 });
  }
  if (!entitlement) {
    return Response.json({ hasAccess: false }, { status: 403 });
  }

  return Response.json(
    { hasAccess: true, code: exam.exam_code, grantedAt: entitlement.granted_at },
    { headers: { "Cache-Control": "no-store" } },
  );
}
