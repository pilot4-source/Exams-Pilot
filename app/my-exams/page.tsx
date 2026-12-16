import Link from "next/link";
import { redirect } from "next/navigation";
import { getVerifiedSupabaseUser } from "@/lib/supabase/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function MyExamsPage() {
  const user = await getVerifiedSupabaseUser();
  if (!user) {
    redirect("/login?next=%2Fmy-exams");
  }

  const supabase = createSupabaseAdminClient();
  const { data: entitlements, error: entitlementError } = await supabase
    .from("exam_entitlements")
    .select("id,exam_id,granted_at")
    .eq("user_id", user.id)
    .order("granted_at", { ascending: false });

  if (entitlementError) {
    throw new Error("Could not load your exam entitlements.");
  }

  const examIds = [...new Set(entitlements?.map((item) => item.exam_id) ?? [])];
  const examsById = new Map<
    string,
    { slug: string; vendorSlug: string; code: string; title: string }
  >();

  if (examIds.length > 0) {
    const { data: exams, error: examsError } = await supabase
      .from("exams")
      .select("id,slug,vendor_id,exam_title,exam_name,exam_code")
      .in("id", examIds);
    if (examsError) {
      throw new Error("Could not load purchased exam details.");
    }

    const vendorIds = [...new Set(exams.map((exam) => exam.vendor_id))];
    const { data: vendors, error: vendorsError } = await supabase
      .from("vendors")
      .select("id,slug")
      .in("id", vendorIds);
    if (vendorsError) {
      throw new Error("Could not load purchased exam vendors.");
    }

    const vendorSlugs = new Map(vendors.map((vendor) => [vendor.id, vendor.slug]));
    for (const exam of exams) {
      const vendorSlug = vendorSlugs.get(exam.vendor_id);
      const code = exam.exam_code;
      const title = exam.exam_title?.trim() || exam.exam_name?.trim();
      if (vendorSlug && code && title) {
        examsById.set(exam.id, { slug: exam.slug, vendorSlug, code, title });
      }
    }
  }

  return (
    <main className="min-h-[65vh] bg-slate-50 px-4 py-12 sm:px-6 lg:py-16">
      <section className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
        <h1 className="text-3xl font-extrabold text-slate-950">My exams</h1>
        <p className="mt-2 text-sm text-slate-600">
          Purchased exam access is linked to your verified account.
        </p>

        {!entitlements?.length ? (
          <div className="mt-8 rounded-xl bg-slate-50 p-6 text-center">
            <p className="text-slate-700">No purchased exam access was found for this account.</p>
            <Link href="/" className="mt-4 inline-flex font-bold text-[#229d13] hover:underline">
              Browse exams
            </Link>
          </div>
        ) : (
          <ul className="mt-7 divide-y divide-slate-100">
            {entitlements.map((entitlement) => {
              const exam = examsById.get(entitlement.exam_id);
              if (!exam) return null;
              return (
                <li
                  key={entitlement.id}
                  className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h2 className="font-bold text-slate-900">{exam.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">{exam.code}</p>
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-800">
                    Access provisioned
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
