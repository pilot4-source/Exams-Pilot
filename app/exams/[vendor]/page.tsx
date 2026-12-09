import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getVendor, listExams, PAGE_SIZE } from "@/lib/exams-db";
import ExamCard from "@/components/exams/ExamCard";
import Pagination from "@/components/exams/Pagination";

type Props = {
  params: Promise<{ vendor: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { vendor } = await params;
  const v = await getVendor(vendor);
  if (!v) return { title: "Vendor not found" };
  return {
    title: `${v.name} Certification Exams | ExamsPilot`,
    description: `All ${v.name} certification exam practice material on ExamsPilot.`,
  };
}

export default async function VendorPage({ params, searchParams }: Props) {
  const { vendor } = await params;
  const sp = await searchParams;
  const v = await getVendor(vendor);
  if (!v) notFound();

  const q = (sp.q ?? "").trim();
  const page = Math.max(1, Number(sp.page) || 1);
  const { exams, total } = await listExams({ vendorId: v.id, q, page });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-slate-950">{v.name} Exams</h1>
      <p className="mt-1 text-slate-600">{total} exams available</p>

      <form action={`/exams/${v.slug}`} className="mt-6 flex max-w-xl gap-2">
        <input name="q" defaultValue={q} placeholder={`Search ${v.name} exams`}
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm" />
        <button className="rounded-lg bg-[#229d13] px-5 py-2.5 text-sm font-semibold text-white">Search</button>
      </form>

      {exams.length === 0 ? (
        <p className="mt-10 text-slate-500">Koi exam nahi mila.</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((e) => (
            <ExamCard key={e.id} exam={e} vendorSlug={v.slug} vendorName={v.name} />
          ))}
        </div>
      )}

      <Pagination basePath={`/exams/${v.slug}`} page={page} total={total} pageSize={PAGE_SIZE} q={q} />
    </main>
  );
}
