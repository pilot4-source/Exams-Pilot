import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getExamBySlugDb } from "@/lib/catalog-db";
import { getExamDate } from "@/lib/exam-date";
import ExamDetailView from "@/components/exams/ExamDetailView";

export const revalidate = 60;

type Params = { vendor: string; slug: string };

export async function generateMetadata({
  params,
}: { params: Promise<Params> }): Promise<Metadata> {
  const { vendor, slug } = await params;
  const exam = await getExamBySlugDb(decodeURIComponent(slug).trim(), vendor.toLowerCase());

  if (!exam) {
    return {
      title: "Exam Not Found | ExamsPilot",
    };
  }

  return {
    title: `${exam.examcode} Exam Questions & Study Material – ExamsPilot`,
    description: `Prepare for ${exam.examcode} – ${exam.examname || exam.examcertification || "Certification"} with verified exam questions and updated study material from ExamsPilot. Instant PDF download. 99% pass rate.`,
  };
}

export default async function ExamDetailNested({
  params,
}: { params: Promise<Params> }) {
  const { vendor, slug } = await params;

  const exam = await getExamBySlugDb(decodeURIComponent(slug).trim(), vendor.toLowerCase());
  if (!exam) return notFound();

  // Agar galat vendor ke URL se aaye to sahi URL par bhej do
  const vendorFromData = exam.vendor?.toLowerCase?.() ?? "";
  if (vendorFromData && vendorFromData !== vendor.toLowerCase()) {
    return redirect(`/exams/${vendorFromData}/${exam.slug}`);
  }

  return <ExamDetailView exam={exam} examDate={getExamDate()} />;
}
