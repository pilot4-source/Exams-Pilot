import type { Metadata } from "next";
import Link from "next/link";
import { listExams, PAGE_SIZE } from "@/lib/exams-db";
import ExamCard from "@/components/exams/ExamCard";
import Pagination from "@/components/exams/Pagination";

export const metadata: Metadata = {
  title: "All Certification Exams | ExamsPilot",
  description: "Browse all IT certification exam practice material on ExamsPilot.",
};

export default async function ExamsPage({ searchParams }: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const page = Math.max(1, Number(sp.page) || 1);
  const { exams, total } = await listExams({ q, page });

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-slate-950">All Exams</h1>
      <p className="mt-1 text-slate-600">{total} exams available</p>

      <form action="/exams" className="mt-6 flex max-w-xl gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search by exam code or title (e.g. AZ-900)"
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm"
        />
        <button className="rounded-lg bg-[#229d13] px-5 py-2.5 text-sm font-semibold text-white">Search</button>
        {q && <Link href="/exams" className="rounded-lg border px-4 py-2.5 text-sm">Clear</Link>}
      </form>

      {exams.length === 0 ? (
        <p className="mt-10 text-slate-500">Koi exam nahi mila.</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((e) => <ExamCard key={e.id} exam={e} />)}
        </div>
      )}

      <Pagination basePath="/exams" page={page} total={total} pageSize={PAGE_SIZE} q={q} />
    </main>
  );
}
