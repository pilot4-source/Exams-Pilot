"use client";

import { useEffect, useState } from "react";
import AdminCrud from "@/components/admin/AdminCrud";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const SEARCH = ["exam_code", "exam_title", "slug"];
const LABELS = {
  vendor: (row: { vendors?: { name?: string | null } | null }) =>
    row.vendors?.name ?? "",
};

export default function ExamsAdmin() {
  const supabase = createSupabaseBrowserClient();
  const [vendors, setVendors] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    supabase.from("vendors").select("id,name").order("name").limit(2000).then(({ data }) =>
      setVendors((data ?? []).map((v) => ({ value: v.id, label: v.name })))
    );
  }, [supabase]);

  return (
    <AdminCrud
      table="exams"
      title="Exams"
      select="*, vendors(name)"
      listColumns={["vendor", "exam_code", "exam_title", "price", "total_questions"]}
      labels={LABELS}
      searchColumns={SEARCH}
      fields={[
        { name: "vendor_id", label: "Vendor", type: "select", options: vendors, required: true },
        { name: "exam_code", label: "Exam Code (e.g. AZ-900)", required: true },
        { name: "exam_title", label: "Exam Title", required: true },
        { name: "slug", label: "Slug (e.g. az-900)", required: true },
        { name: "exam_name", label: "Exam Name" },
        { name: "certification", label: "Certification" },
        { name: "price", label: "Price", type: "number" },
        { name: "review_count", label: "Review Count", type: "number" },
        { name: "update_date", label: "Update Date (e.g. November 19, 2025)" },
        { name: "total_questions", label: "Total Questions", type: "number" },
        { name: "formats", label: "Formats", type: "csv" },
      ]}
    />
  );
}
