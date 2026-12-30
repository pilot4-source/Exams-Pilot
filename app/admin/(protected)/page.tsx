import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  Plus,
  Store,
} from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

export default async function AdminDashboard() {
  const supabase = await createSupabaseServerClient();
  const [
    vendorsCount,
    examsCount,
    blogsCount,
    latestExams,
    latestBlogs,
  ] = await Promise.all([
    supabase.from("vendors").select("id", { count: "exact", head: true }),
    supabase.from("exams").select("id", { count: "exact", head: true }),
    supabase.from("blogs").select("id", { count: "exact", head: true }),
    supabase
      .from("exams")
      .select("id,exam_title,exam_code,slug,created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("blogs")
      .select("id,title,slug,date,created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const queryErrors = [
    vendorsCount.error,
    examsCount.error,
    blogsCount.error,
    latestExams.error,
    latestBlogs.error,
  ].filter((error) => error !== null);
  if (queryErrors.length > 0) {
    queryErrors.forEach((error) =>
      console.error("Failed to load admin dashboard data:", error.message)
    );
    throw new Error("Unable to load admin dashboard data.");
  }

  const cards = [
    {
      label: "Total Vendors",
      count: vendorsCount.count ?? 0,
      href: "/admin/vendors",
      icon: Store,
    },
    {
      label: "Total Exams",
      count: examsCount.count ?? 0,
      href: "/admin/exams",
      icon: BookOpen,
    },
    {
      label: "Total Blog Posts",
      count: blogsCount.count ?? 0,
      href: "/admin/blogs",
      icon: FileText,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-950">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your ExamsPilot content.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Vendor", href: "/admin/vendors?new=1" },
            { label: "Exam", href: "/admin/exams?new=1" },
            { label: "Blog Post", href: "/admin/blogs?new=1" },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="inline-flex items-center gap-2 rounded-lg bg-[#229d13] px-3 py-2 text-sm font-bold text-white transition hover:bg-green-800"
            >
              <Plus className="h-4 w-4" />
              Add {item.label}
            </Link>
          ))}
        </div>
      </header>

      <section
        aria-label="Content totals"
        className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {cards.map(({ label, count, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-green-300 hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="rounded-lg bg-green-50 p-3 text-[#229d13]">
                <Icon className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-5 w-5 text-slate-400 transition group-hover:text-[#229d13]" />
            </div>
            <p className="mt-5 text-sm font-semibold text-slate-500">{label}</p>
            <p className="mt-1 text-3xl font-extrabold text-slate-950">{count}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-bold text-slate-950">Latest Exams</h2>
            <Link
              href="/admin/exams"
              className="text-sm font-semibold text-[#229d13] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Exam</th>
                  <th className="px-5 py-3 font-semibold">Code</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody>
                {(latestExams.data ?? []).map((exam) => (
                  <tr key={exam.id} className="border-t border-slate-100">
                    <td className="max-w-56 truncate px-5 py-3 font-medium text-slate-800">
                      {exam.exam_title ?? exam.slug}
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {exam.exam_code ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                      {formatDate(exam.created_at)}
                    </td>
                  </tr>
                ))}
                {latestExams.data?.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-slate-500">
                      No exams yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-bold text-slate-950">Latest Blog Posts</h2>
            <Link
              href="/admin/blogs"
              className="text-sm font-semibold text-[#229d13] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Title</th>
                  <th className="px-5 py-3 font-semibold">Published</th>
                  <th className="px-5 py-3 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody>
                {(latestBlogs.data ?? []).map((blog) => (
                  <tr key={blog.id} className="border-t border-slate-100">
                    <td className="max-w-56 truncate px-5 py-3 font-medium text-slate-800">
                      {blog.title}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                      {blog.date ? formatDate(blog.date) : "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                      {formatDate(blog.created_at)}
                    </td>
                  </tr>
                ))}
                {latestBlogs.data?.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-slate-500">
                      No blog posts yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
