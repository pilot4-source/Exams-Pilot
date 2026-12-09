import type { Metadata } from "next";
import Link from "next/link";
import { listVendors } from "@/lib/exams-db";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Exam Vendors | ExamsPilot",
  description: "Browse certification exams by vendor.",
};

export default async function VendorsPage() {
  const vendors = await listVendors();
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-extrabold text-slate-950">Vendors</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {vendors.map((v) => (
          <Link
            key={v.id}
            href={`/exams/${v.slug}`}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-[#65be08] hover:text-[#229d13]"
          >
            {v.name}
          </Link>
        ))}
      </div>
    </main>
  );
}
