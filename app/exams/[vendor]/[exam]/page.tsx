import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getExam, toExam } from "@/lib/exams-db";
import AddToCartButton from "@/components/AddToCartButton";
import ExamTabs from "@/components/exams/exams/ExamTabs";
import DemoQuestions from "@/components/exams/exams/DemoQuestions";

export const revalidate = 60;

type Props = { params: Promise<{ vendor: string; exam: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { vendor, exam } = await params;
  const found = await getExam(vendor, exam);
  if (!found) return { title: "Exam not found" };
  const { exam: e, vendor: v } = found;
  return {
    title: `${e.exam_code} Exam Questions - ${v.name} | ExamsPilot`,
    description: `Prepare for the ${v.name} ${e.exam_code} (${e.exam_name ?? e.exam_title}) exam with ExamsPilot practice material.`,
  };
}

export default async function ExamPage({ params }: Props) {
  const { vendor, exam } = await params;
  const found = await getExam(vendor, exam);
  if (!found) notFound();
  const { exam: e, vendor: v } = found;
  const price = Number(e.price ?? 0);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <nav className="mb-4 text-sm text-slate-500">
        <Link href="/exams" className="hover:text-[#229d13]">Exams</Link> /{" "}
        <Link href={`/exams/${v.slug}`} className="hover:text-[#229d13]">{v.name}</Link> / {e.exam_code}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <span className="inline-flex rounded-full bg-[#65be08]/10 px-3 py-1 text-xs font-bold text-[#229d13]">
            {v.name}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-950">{e.exam_title}</h1>
          <p className="mt-2 text-slate-600">{e.exam_name}</p>
          {e.certification && <p className="text-sm text-slate-500">Certification: {e.certification}</p>}

          <div className="mt-8">
            <ExamTabs exam={toExam(e, v.slug, v.name)} examCode={e.exam_code} />
          </div>

          <section className="mt-10">
            <h2 className="mb-4 text-2xl font-extrabold text-slate-950">Demo Questions</h2>
            <DemoQuestions examCode={e.exam_code} />
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <p className="text-3xl font-extrabold text-slate-950">${price.toFixed(2)}</p>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Exam code</dt><dd className="font-semibold">{e.exam_code}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Questions</dt><dd className="font-semibold">{e.total_questions ?? 0}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Format</dt><dd className="font-semibold">{(e.formats ?? ["PDF"]).join(", ")}</dd></div>
            {e.update_date && <div className="flex justify-between"><dt className="text-slate-500">Updated</dt><dd className="font-semibold">{e.update_date}</dd></div>}
          </dl>
          <div className="mt-6">
            <AddToCartButton slug={e.slug} title={e.exam_title} code={e.exam_code} price={price} />
          </div>
        </aside>
      </div>
    </main>
  );
}
