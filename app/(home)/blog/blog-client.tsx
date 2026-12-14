"use client";

import Link from "next/link";
import Image from "next/image";
import { CalendarDays, Clock, ArrowRight, Search, BookOpen, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";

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

type BlogClientProps = {
  blogs: Blog[];
};

export default function BlogClient({ blogs }: BlogClientProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(() => {
    return ["All", ...Array.from(new Set(blogs.map((blog) => blog.category)))];
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesSearch =
        blog.title.toLowerCase().includes(search.toLowerCase()) ||
        blog.excerpt.toLowerCase().includes(search.toLowerCase()) ||
        blog.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === "All" || blog.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [blogs, search, activeCategory]);

  const featuredBlog = filteredBlogs[0];
  const remainingBlogs = filteredBlogs.slice(1);

  return (
    <main className="min-h-screen bg-[#f7fafc] text-slate-900">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#229d13] to-[#65be08] px-4 py-20 sm:px-6 lg:px-8">
        <div className="absolute left-[-120px] top-[-120px] h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-[-140px] right-[-100px] h-96 w-96 rounded-full bg-green-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur">
              <Sparkles className="h-4 w-4" />
              Certification Guides & Exam Preparation
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              ExamsPilot Blog
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-white sm:text-lg">
              Explore practical certification guides, exam preparation tips,
              career roadmaps, and detailed study plans for IT professionals.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <div className="relative w-full max-w-xl">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search blogs, certifications, topics..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="w-full rounded-2xl border border-white/20 bg-white px-12 py-4 text-sm font-medium text-slate-800 shadow-xl outline-none transition focus:ring-4 focus:ring-[#65be08]/30"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 md:px-8 lg:px-10 xl:px-14">
        <div className="flex gap-3 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-full border px-5 py-2 text-sm font-semibold transition ${
                activeCategory === category
                  ? "border-[#65be08] bg-[#65be08] text-white shadow-lg shadow-[#65be08]/20"
                  : "border-slate-200 bg-white text-slate-700 hover:border-[#65be08] hover:text-[#65be08]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {featuredBlog ? (
        <section className="mx-auto max-w-[1440px] px-4 pb-12 sm:px-6 md:px-8 lg:px-10 xl:px-14">
          <div className="grid overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl lg:grid-cols-2">
            <div className="relative aspect-[16/9] lg:aspect-auto min-h-[280px] sm:min-h-[340px] bg-slate-100">
              <Image
                src={featuredBlog.image}
                alt={featuredBlog.title}
                fill
                className="object-contain"
                priority
              />
              <div className="absolute left-5 top-5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#65be08] shadow">
                Featured
              </div>
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-10">
              <div className="mb-5 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span className="rounded-full bg-[#65be08]/10 px-3 py-1 font-semibold text-[#65be08]">
                  {featuredBlog.category}
                </span>
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-4 w-4" />
                  {featuredBlog.date}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {featuredBlog.readTime}
                </span>
              </div>

              <h2 className="text-3xl font-extrabold leading-tight text-slate-950 sm:text-4xl">
                {featuredBlog.title}
              </h2>

              <p className="mt-5 text-base leading-8 text-slate-600">
                {featuredBlog.excerpt}
              </p>

              <Link prefetch={true} href={`/blog/${featuredBlog.slug}`}
                className="mt-7 inline-flex w-fit items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0F172A] to-[#65be08] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#65be08]/20 transition hover:scale-[1.02]"
              >
                Read Full Guide
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-6 md:px-8 lg:px-10 xl:px-14">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
              Latest Certification Articles
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Detailed guides to help you prepare smarter.
            </p>
          </div>

          <div className="hidden rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-600 shadow sm:block">
            {filteredBlogs.length} Articles
          </div>
        </div>

        {filteredBlogs.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow">
            <BookOpen className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-4 text-xl font-bold text-slate-900">
              No blogs found
            </h3>
            <p className="mt-2 text-slate-500">
              Try another keyword or category.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {remainingBlogs.map((blog) => (
              <article
                key={blog.id}
                className="group overflow-hidden rounded-[1.7rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
              >
                <Link prefetch={true} href={`/blog/${blog.slug}`} className="block">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-200">
                    <Image
                      src={blog.image}
                      alt={blog.title}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#65be08] shadow">
                      {blog.category}
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="mb-4 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-4 w-4" />
                        {blog.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {blog.readTime}
                      </span>
                    </div>

                    <h3 className="line-clamp-2 text-xl font-extrabold leading-snug text-slate-950 transition group-hover:text-[#65be08]">
                      {blog.title}
                    </h3>

                    <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-600">
                      {blog.excerpt}
                    </p>

                    <div className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#65be08]">
                      Read More
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}