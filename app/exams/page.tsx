import Link from "next/link";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import AddToCartButton from "@/components/AddToCartButton";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export default async function ExamsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const parsedPage = Number.parseInt(pageParam ?? "1", 10);
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const start = (page - 1) * PAGE_SIZE;
  const supabase = createSupabaseAdminClient();
  const { data: exams, error: examsError } = await supabase
    .from("exams")
    .select("id,slug,vendor_id,exam_title,exam_name,exam_code,price")
    .gt("price", 0)
    .order("exam_title", { ascending: true })
    .order("id", { ascending: true })
    .range(start, start + PAGE_SIZE);

  if (examsError) {
    throw new Error("Could not load the exam catalog.");
  }

  const hasNextPage = exams.length > PAGE_SIZE;
  const visibleExams = exams.slice(0, PAGE_SIZE);
  const vendorIds = [...new Set(visibleExams.map((exam) => exam.vendor_id))];
  const { data: vendors, error: vendorsError } = vendorIds.length
    ? await supabase.from("vendors").select("id,slug,name").in("id", vendorIds)
    : { data: [], error: null };

  if (vendorsError) {
    throw new Error("Could not load exam vendors.");
  }

  const vendorById = new Map(vendors.map((vendor) => [vendor.id, vendor]));
  const catalogItems = visibleExams.flatMap((exam) => {
    const vendor = vendorById.get(exam.vendor_id);
    const title = exam.exam_title?.trim() || exam.exam_name?.trim();
    const code = exam.exam_code?.trim();
    if (
      !vendor?.slug ||
      !title ||
      !code ||
      exam.price === null ||
      !Number.isFinite(exam.price) ||
      exam.price <= 0
    ) {
      return [];
    }
    return [{
      id: exam.id,
      slug: exam.slug.trim(),
      vendorSlug: vendor.slug.trim(),
      vendorName: vendor.name,
      title,
      code,
      price: exam.price,
    }];
  });

  return (
    <main className="min-h-[65vh] bg-slate-50 px-4 py-12 sm:px-6 lg:py-16">
      <section className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-wide text-[#229d13]">Exam catalog</p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-950">Browse certification exams</h1>
          <p className="mt-2 text-sm text-slate-600">
            Prices are confirmed from the catalog again by the server at checkout.
          </p>
        </div>

        {catalogItems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-700">
            No exams are currently available on this page.
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {catalogItems.map((exam) => (
              <li key={exam.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {exam.vendorName}
                </p>
                <h2 className="mt-2 min-h-12 text-lg font-bold text-slate-950">{exam.title}</h2>
                <p className="mt-1 text-sm text-slate-600">{exam.code}</p>
                <p className="mt-4 text-xl font-extrabold text-slate-900">
                  ${exam.price.toFixed(2)} USD
                </p>
                <div className="mt-auto pt-5">
                  <AddToCartButton
                    slug={exam.slug}
                    vendorSlug={exam.vendorSlug}
                    title={exam.title}
                    code={exam.code}
                    price={exam.price}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}

        <nav className="mt-9 flex items-center justify-between" aria-label="Exam catalog pages">
          {page > 1 ? (
            <Link
              href={`/exams?page=${page - 1}`}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Previous
            </Link>
          ) : <span />}
          <span className="text-sm text-slate-500">Page {page}</span>
          {hasNextPage ? (
            <Link
              href={`/exams?page=${page + 1}`}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Next
            </Link>
          ) : <span />}
        </nav>
      </section>
    </main>
  );
}
