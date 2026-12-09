"use client";
import AdminCrud from "@/components/admin/AdminCrud";

const SEARCH = ["title", "slug", "category"];

export default function BlogsAdmin() {
  return (
    <AdminCrud
      table="blogs"
      title="Blogs"
      orderBy="date"
      listColumns={["title", "category", "date"]}
      searchColumns={SEARCH}
      fields={[
        { name: "title", label: "Title", required: true },
        { name: "slug", label: "Slug", required: true },
        { name: "excerpt", label: "Excerpt", type: "textarea" },
        { name: "category", label: "Category" },
        { name: "author", label: "Author" },
        { name: "date", label: "Date", type: "date" },
        { name: "read_time", label: "Read time (e.g. 6 min read)" },
        { name: "image", label: "Image path (e.g. /blogs/ccna-guide.jpg)" },
        { name: "meta_title", label: "Meta Title" },
        { name: "meta_description", label: "Meta Description", type: "textarea" },
        { name: "keywords", label: "Keywords", type: "csv" },
        { name: "content", label: "Content (JSON)", type: "json" },
      ]}
    />
  );
}
