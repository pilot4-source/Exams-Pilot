import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  User,
  CheckCircle2,
  BookOpen,
  Tag
} from "lucide-react";
import { getAllBlogs, getBlogBySlug } from "@/lib/blogs-db";

export const revalidate = 60;

type BlogSection = {
  heading: string;
  paragraphs: string[];
};

type Blog = {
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

type BlogDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateStaticParams() {
  const blogs = await getAllBlogs();
  return blogs.map((blog) => ({
    slug: blog.slug
  }));
}

export async function generateMetadata({
  params
}: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog) {
    return {
      title: "Blog Not Found | ExamsPilot",
      description: "The requested blog article could not be found."
    };
  }

  return {
    title: blog.metaTitle,
    description: blog.metaDescription,
    keywords: blog.keywords,
    alternates: {
      canonical: `/blog/${blog.slug}`
    },
    openGraph: {
      title: blog.metaTitle,
      description: blog.metaDescription,
      url: `/blog/${blog.slug}`,
      siteName: "ExamsPilot",
      type: "article",
      images: [
        {
          url: blog.image,
          width: 1200,
          height: 630,
          alt: blog.title
        }
      ]
    }
  };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  const blogs = await getAllBlogs();

  const relatedBlogs = blogs
    .filter((item) => item.slug !== blog.slug && item.category === blog.category)
    .slice(0, 3);

  const fallbackRelatedBlogs = blogs
    .filter((item) => item.slug !== blog.slug)
    .slice(0, 3);

  const finalRelatedBlogs =
    relatedBlogs.length > 0 ? relatedBlogs : fallbackRelatedBlogs;

  return (
    <main className="min-h-screen bg-[#f7fafc] text-slate-900">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#229d13] to-[#65be08] px-4 py-16 sm:px-6 lg:px-8">
        <div className="absolute left-[-120px] top-[-120px] h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-[-120px] right-[-100px] h-96 w-96 rounded-full bg-green-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-[1440px]">
          <Link prefetch={true} href="/blog"
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Blog
          </Link>

          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#65be08] shadow-lg">
            <Tag className="h-4 w-4" />
            {blog.category}
          </div>

          <h1 className="max-w-4xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            {blog.title}
          </h1>

          <p className="mt-6 max-w-3xl text-base leading-8 text-white sm:text-lg">
            {blog.excerpt}
          </p>

          <div className="mt-8 flex flex-wrap gap-4 text-sm font-medium text-white">
            <span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur">
              <User className="h-4 w-4" />
              {blog.author}
            </span>

            <span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur">
              <CalendarDays className="h-4 w-4" />
              {blog.date}
            </span>

            <span className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur">
              <Clock className="h-4 w-4" />
              {blog.readTime}
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 md:px-8 lg:px-10 xl:px-14">
        <div className="relative mx-auto w-full aspect-[16/9] max-w-[1200px] overflow-hidden rounded-[2rem] bg-slate-100 shadow-xl border border-slate-200">
          <Image
            src={blog.image}
            alt={blog.title}
            fill
            priority
            className="object-contain"
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-8 px-4 pb-20 sm:px-6 md:px-8 lg:grid-cols-[1fr_320px] lg:px-10 xl:px-14">
        <article className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-8 rounded-3xl border border-[#65be08]/20 bg-[#65be08]/10 p-6">
            <div className="flex items-start gap-4">
              <div className="rounded-2xl bg-[#65be08] p-3 text-white">
                <BookOpen className="h-6 w-6" />
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-slate-950">
                  What you will learn
                </h2>
                <p className="mt-2 text-sm leading-7 text-slate-600">
                  This guide explains important concepts, preparation methods,
                  exam strategy, and practical tips to help you prepare with a
                  clear direction.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-10">
            {blog.content.map((section, index) => (
              <section key={section.heading}>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-r from-[#0F172A] to-[#65be08] text-sm font-extrabold text-white">
                    {index + 1}
                  </div>

                  <h2 className="text-2xl font-extrabold text-slate-950">
                    {section.heading}
                  </h2>
                </div>

                <div className="space-y-4">
                  {section.paragraphs.map((paragraph, pIndex) => {
                    // "### Sawal" wali lines ko chhoti heading ki tarah dikhao
                    const sub = paragraph.match(/^#{3,6}\s+([\s\S]*)$/);
                    if (sub) {
                      return (
                        <h3
                          key={`${pIndex}-${paragraph}`}
                          className="pt-3 text-xl font-bold text-slate-950"
                        >
                          {sub[1]}
                        </h3>
                      );
                    }
                    return (
                      <p
                        key={`${pIndex}-${paragraph}`}
                        className="text-base leading-8 text-slate-700"
                      >
                        {paragraph}
                      </p>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-12 rounded-3xl bg-gradient-to-br from-[#0F172A] to-[#65be08] p-7 text-white">
            <h2 className="text-2xl font-extrabold">
              Final Preparation Advice
            </h2>
            <p className="mt-3 leading-8 text-white">
              Study the concepts carefully, practice regularly, review your
              mistakes, and focus on understanding the logic behind every answer.
              This approach helps you prepare with confidence instead of relying
              only on memorization.
            </p>
          </div>
        </article>

        <aside className="space-y-6">
          <div className="sticky top-24 space-y-6">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-extrabold text-slate-950">
                Article Summary
              </h3>

              <div className="mt-5 space-y-4 text-sm text-slate-600">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#65be08]" />
                  Detailed certification guidance
                </div>

                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#65be08]" />
                  Practical exam preparation tips
                </div>

                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#65be08]" />
                  Beginner-friendly explanation
                </div>

                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-[#65be08]" />
                  Updated study approach
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-extrabold text-slate-950">
                Keywords
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {blog.keywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="rounded-full bg-[#65be08]/10 px-3 py-2 text-xs font-bold text-[#65be08]"
                  >
                    {keyword}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] bg-gradient-to-br from-[#0F172A] to-[#65be08] p-6 text-white shadow-lg">
              <h3 className="text-xl font-extrabold">
                Prepare Smarter with ExamsPilot
              </h3>

              <p className="mt-3 text-sm leading-7 text-white">
                Explore exam guides, practice questions, and certification
                preparation resources designed for IT professionals.
              </p>

              <Link prefetch={true} href="/exams"
                className="mt-5 inline-flex rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-[#65be08] transition hover:bg-[#65be08]/10"
              >
                Browse Exams
              </Link>
            </div>
          </div>
        </aside>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-6 md:px-8 lg:px-10 xl:px-14">
        <div className="mb-8">
          <h2 className="text-3xl font-extrabold text-slate-950">
            Related Articles
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Continue reading more certification preparation guides.
          </p>
        </div>

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {finalRelatedBlogs.map((item) => (
            <Link
              key={item.id}
              href={`/blog/${item.slug}`}
              className="group overflow-hidden rounded-[1.7rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-200">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-6">
                <span className="rounded-full bg-[#65be08]/10 px-3 py-1 text-xs font-bold text-[#65be08]">
                  {item.category}
                </span>

                <h3 className="mt-4 line-clamp-2 text-lg font-extrabold text-slate-950 transition group-hover:text-[#65be08]">
                  {item.title}
                </h3>

                <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                  {item.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}