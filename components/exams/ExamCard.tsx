import Link from "next/link";
import type { ExamRow } from "@/lib/exams-db";

export default function ExamCard({ exam, vendorSlug, vendorName }: {
  exam: ExamRow; vendorSlug?: string; vendorName?: string;
}) {
  const vSlug = vendorSlug ?? exam.vendors?.slug ?? "";
  const vName = vendorName ?? exam.vendors?.name ?? "";
  return (
    <Link
      href={`/exams/${vSlug}/${exam.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#65be08]/60 hover:shadow-lg"
    >
      <div>
        <span className="inline-flex rounded-full bg-[#65be08]/10 px-3 py-1 text-xs font-bold text-[#229d13]">
          {vName}
        </span>
        <h3 className="mt-3 text-lg font-extrabold text-slate-950 group-hover:text-[#229d13]">
          {exam.exam_code}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-600">{exam.exam_title}</p>
      </div>
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="font-bold text-slate-900">${Number(exam.price ?? 0).toFixed(2)}</span>
        <span className="text-slate-500">{exam.total_questions ?? 0} questions</span>
      </div>
    </Link>
  );
}
