// Supabase se blogs padhne wale functions (server par chalte hain)
import { supabasePublic } from "@/lib/supabase/public";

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
};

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
  image: b.image ?? "",
  metaTitle: b.meta_title ?? b.title,
  metaDescription: b.meta_description ?? "",
  keywords: b.keywords ?? [],
  content: b.content ?? [],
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
