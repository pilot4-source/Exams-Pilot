// Supabase se exams/vendors padhne wale functions (server par chalte hain)
import { supabasePublic } from "@/lib/supabase/public";
import type { Exam, Vendor, VendorSlug } from "@/lib/catalog";

type DbExam = {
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
  vendors?: { slug: string; name: string } | null;
};

export function toExam(r: DbExam, vendorSlug?: string, vendorName?: string): Exam {
  const vSlug = vendorSlug ?? r.vendors?.slug ?? "";
  const vName = vendorName ?? r.vendors?.name ?? "";
  return {
    vendor: vSlug as VendorSlug,
    slug: r.slug,
    examtitle: r.exam_title,
    examcode: r.exam_code,
    examname: r.exam_name ?? "",
    examcertification: r.certification ?? "",
    price: Number(r.price ?? 0),
    review: Number(r.review_count ?? 0),
    updateDate: r.update_date ?? "",
    totalQuestions: Number(r.total_questions ?? 0),
    formats: r.formats ?? ["PDF"],
    follower: vName,
  };
}

export async function getVendorsDb(): Promise<Vendor[]> {
  const { data, error } = await supabasePublic
    .from("vendors")
    .select("slug,name")
    .order("name", { ascending: true })
    .limit(1000);
  if (error) {
    console.error("[catalog-db] getVendorsDb failed:", error.message);
    return [];
  }
  return (data ?? []) as unknown as Vendor[];
}

export async function getVendorBySlugDb(slug: string): Promise<Vendor | null> {
  const { data, error } = await supabasePublic
    .from("vendors")
    .select("slug,name")
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    console.error("[catalog-db] getVendorBySlugDb failed:", error.message);
    return null;
  }
  return (data as unknown as Vendor) ?? null;
}

export async function getExamsByVendorDb(vendorSlug: string): Promise<Exam[]> {
  const { data, error } = await supabasePublic
    .from("exams")
    .select("*, vendors!inner(slug,name)")
    .eq("vendors.slug", vendorSlug)
    .order("exam_code", { ascending: true })
    .limit(1000);
  if (error) {
    console.error("[catalog-db] getExamsByVendorDb failed:", error.message);
    return [];
  }
  return ((data ?? []) as unknown as DbExam[]).map((r) => toExam(r));
}

// vendorHint dene se sahi vendor wala exam milta hai (slug kai vendors mein ek jaisa ho sakta hai)
export async function getExamBySlugDb(slug: string, vendorHint?: string): Promise<Exam | null> {
  if (vendorHint) {
    const { data, error } = await supabasePublic
      .from("exams")
      .select("*, vendors!inner(slug,name)")
      .eq("slug", slug)
      .eq("vendors.slug", vendorHint)
      .limit(1);
    if (error) {
      console.error("[catalog-db] getExamBySlugDb failed:", error.message);
      return null;
    }
    const row = (data ?? [])[0] as unknown as DbExam | undefined;
    if (row) return toExam(row);
  }
  const { data, error } = await supabasePublic
    .from("exams")
    .select("*, vendors(slug,name)")
    .eq("slug", slug)
    .limit(1);
  if (error) {
    console.error("[catalog-db] getExamBySlugDb failed:", error.message);
    return null;
  }
  const row = (data ?? [])[0] as unknown as DbExam | undefined;
  return row ? toExam(row) : null;
}

const safe = (s: string) => s.replace(/[,()%*_\\"]/g, " ").trim();

// search ke liye candidate exams
export async function searchCandidatesDb(q: string): Promise<Exam[]> {
  const clean = safe(q);
  if (!clean) return [];
  const strip = clean.toLowerCase().replace(/[^a-z0-9]/g, "");
  const filters = [
    `exam_code.ilike.%${clean}%`,
    `exam_title.ilike.%${clean}%`,
    `exam_name.ilike.%${clean}%`,
    `slug.ilike.%${clean}%`,
  ];
  if (strip) filters.push(`exam_code.ilike.%${strip.split("").join("%")}%`);

  const [byExam, vend] = await Promise.all([
    supabasePublic.from("exams").select("*, vendors(slug,name)").or(filters.join(",")).limit(150),
    supabasePublic.from("vendors").select("id").or(`name.ilike.%${clean}%,slug.ilike.%${clean}%`).limit(10),
  ]);

  if (byExam.error) {
    console.error("[catalog-db] searchCandidatesDb failed:", byExam.error.message);
  }
  if (vend.error) {
    console.error("[catalog-db] searchCandidatesDb failed:", vend.error.message);
  }
  if (byExam.error || vend.error) return [];

  let rows = (byExam.data ?? []) as unknown as DbExam[];
  const ids = ((vend.data ?? []) as { id: string }[]).map((v) => v.id);
  if (ids.length) {
    const { data, error } = await supabasePublic
      .from("exams")
      .select("*, vendors(slug,name)")
      .in("vendor_id", ids)
      .limit(60);
    if (error) {
      console.error("[catalog-db] searchCandidatesDb failed:", error.message);
      return [];
    }
    rows = rows.concat((data ?? []) as unknown as DbExam[]);
  }
  const seen = new Set<string>();
  return rows.filter((r) => !seen.has(r.id) && seen.add(r.id)).map((r) => toExam(r));
}
