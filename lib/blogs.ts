import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sanitizeBlogHtml } from "@/lib/blog-html";
import type { Database, Json } from "@/lib/supabase/database.types";

type BlogRow = Database["public"]["Tables"]["blogs"]["Row"];

export type BlogSection = {
  heading: string;
  paragraphs: string[];
};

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

function formatBlogDate(value: string | null): string {
  if (!value) return "";

  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function normalizeContent(value: Json | null): BlogSection[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return [];
    }

    const section = item as {
      heading?: unknown;
      paragraphs?: unknown;
    };

    if (typeof section.heading !== "string") return [];

    const paragraphs = Array.isArray(section.paragraphs)
      ? section.paragraphs.filter(
          (paragraph): paragraph is string =>
            typeof paragraph === "string"
        )
      : [];

    return [{
      heading: section.heading,
      paragraphs,
    }];
  });
}

function mapBlog(row: BlogRow): Blog {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt ?? "",
    category: row.category ?? "General",
    author: row.author ?? "ExamsPilot",
    date: formatBlogDate(row.date ?? row.created_at),
    readTime: row.read_time ?? "5 min read",
    image: row.image ?? "",
    metaTitle: row.meta_title ?? row.title,
    metaDescription: row.meta_description ?? row.excerpt ?? "",
    keywords: row.keywords ?? [],
    content: normalizeContent(row.content),
    contentHtml: sanitizeBlogHtml(row.content_html),
  };
}

export async function getBlogs(): Promise<Blog[]> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("blogs")
    .select("*")
    .order("date", { ascending: false, nullsFirst: false });

  if (error) {
    console.error("Failed to fetch blogs from Supabase:", error.message);
    throw new Error("Unable to load blog articles.");
  }

  return (data ?? []).map(mapBlog);
}

export async function getBlogBySlug(
  slug: string
): Promise<Blog | null> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("blogs")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error("Failed to fetch blog:", error.message);
    throw new Error("Unable to load this blog article.");
  }

  return data ? mapBlog(data) : null;
}
