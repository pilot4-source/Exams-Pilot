import { supabasePublic } from "@/lib/supabase/public";
import type { Exam } from "@/lib/catalog";

export const PAGE_SIZE = 24;

export type ExamRow = {
  id: string;
  slug: string;
  exam_title: string;
  exam_code: string;
  exam_name: string | null;
  certification: string | null;
  price: number | null;
  review_count: number | null;
  update_date: string | null;
  total_questions: number | null;
  formats: string[] | null;
  vendors: { slug: string; name: string } | null;
};

export type Vendor = { id: string; slug: string; name: string; description: string | null };

// search text se special characters hata do (Supabase filter ke liye)
const clean = (s: string) => s.replace(/[,()%_*\\]/g, " ").trim();

export async function listExams(opts: { q?: string; vendorId?: string; page?: number }) {
  const page = Math.max(1, opts.page ?? 1);
  let query = supabasePublic
    .from("exams")
    .select("*, vendors(slug,name)", { count: "exact" })
    .order("exam_code", { ascending: true })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (opts.vendorId) query = query.eq("vendor_id", opts.vendorId);
  const q = clean(opts.q ?? "");
  if (q) query = query.or(`exam_code.ilike.%${q}%,exam_title.ilike.%${q}%`);

  const { data, count } = await query;
  return { exams: (data ?? []) as unknown as ExamRow[], total: count ?? 0 };
}

export async function getVendor(slug: string): Promise<Vendor | null> {
  const { data } = await supabasePublic
    .from("vendors")
    .select("id,slug,name,description")
    .eq("slug", slug)
    .maybeSingle();
  return (data as Vendor) ?? null;
}

export async function listVendors(): Promise<Vendor[]> {
  const { data } = await supabasePublic
    .from("vendors")
    .select("id,slug,name,description")
    .order("name", { ascending: true })
    .limit(2000);
  return (data ?? []) as Vendor[];
}

export async function getExam(vendorSlug: string, examParam: string) {
  const vendor = await getVendor(vendorSlug);
  if (!vendor) return null;
  const param = decodeURIComponent(examParam);

  let { data } = await supabasePublic
    .from("exams")
    .select("*")
    .eq("vendor_id", vendor.id)
    .eq("slug", param)
    .maybeSingle();

  if (!data) {
    // fallback: URL mein exam code ho (case-insensitive)
    const res = await supabasePublic
      .from("exams")
      .select("*")
      .eq("vendor_id", vendor.id)
      .ilike("exam_code", clean(param))
      .limit(1)
      .maybeSingle();
    data = res.data;
  }
  if (!data) return null;
  return { vendor, exam: data as unknown as ExamRow };
}

// ExamTabs component jo "Exam" type mangta hai, uske liye
export function toExam(row: ExamRow, vendorSlug: string, vendorName: string): Exam {
  return {
    vendor: vendorSlug,
    slug: row.slug,
    examtitle: row.exam_title,
    examcode: row.exam_code,
    examname: row.exam_name ?? row.exam_title,
    examcertification: row.certification ?? "",
    price: Number(row.price ?? 0),
    review: Number(row.review_count ?? 0),
    updateDate: row.update_date ?? "",
    totalQuestions: Number(row.total_questions ?? 0),
    formats: row.formats ?? ["PDF"],
    follower: vendorName,
  };
}
