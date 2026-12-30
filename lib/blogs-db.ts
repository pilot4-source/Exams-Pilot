import "server-only";

// Supabase se blogs padhne wale functions (server par chalte hain)
import { supabasePublic } from "@/lib/supabase/public";
import { sanitizeBlogHtml } from "@/lib/blog-html";

export type BlogSection = { heading: string; paragraphs: string[] };

export type Blog = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  image: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  content: BlogSection[];
  contentHtml: string;
};

const FALLBACK_IMAGE = "/blogimg.png";

// Image ka path hamesha sahi shakal mein rakho (warna next/image crash karta hai)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeImage(img: any): string {
  const s = String(img ?? "").trim();
  if (!s) return FALLBACK_IMAGE;
  if (/^https?:\/\//i.test(s)) {
    try {
      return new URL(s).hostname.endsWith(".supabase.co") ? s : FALLBACK_IMAGE;
    } catch {
      return FALLBACK_IMAGE;
    }
  }
  return s.startsWith("/") ? s : `/${s}`;
}

// Content galat shakal mein ho tab bhi page crash na kare
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeContent(raw: any): BlogSection[] {
  let v = raw;
  if (typeof v === "string") {
    try {
      v = JSON.parse(v);
    } catch {
      v = [{ heading: "", paragraphs: [v] }];
    }
  }
  if (!Array.isArray(v)) return [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return v.map((s: any, i: number) => {
    if (typeof s === "string") {
      return { heading: i === 0 ? "Introduction" : `Section ${i + 1}`, paragraphs: [s] };
    }
    const p = s?.paragraphs ?? s?.paragraph ?? s?.body ?? s?.text;
    const paragraphs = Array.isArray(p) ? p.map(String) : typeof p === "string" ? [p] : [];
    return { heading: String(s?.heading ?? s?.title ?? `Section ${i + 1}`), paragraphs };
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeKeywords(k: any): string[] {
  if (Array.isArray(k)) return k.map(String);
  if (typeof k === "string") return k.split(",").map((x) => x.trim()).filter(Boolean);
  return [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toBlog = (b: any): Blog => ({
  id: b.id,
  title: b.title,
  slug: b.slug,
  excerpt: b.excerpt ?? "",
  category: b.category ?? "",
  author: b.author ?? "",
  date: b.date ?? "",
  readTime: b.read_time ?? "",
  image: normalizeImage(b.image),
  metaTitle: b.meta_title ?? b.title,
  metaDescription: b.meta_description ?? "",
  keywords: normalizeKeywords(b.keywords),
  content: normalizeContent(b.content),
  contentHtml: sanitizeBlogHtml(b.content_html),
});

export async function getAllBlogs(): Promise<Blog[]> {
  const { data } = await supabasePublic
    .from("blogs")
    .select("*")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  return (data ?? []).map(toBlog);
}

export async function getBlogBySlug(slug: string): Promise<Blog | undefined> {
  const { data } = await supabasePublic.from("blogs").select("*").eq("slug", slug).maybeSingle();
  return data ? toBlog(data) : undefined;
}
