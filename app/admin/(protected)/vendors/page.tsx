"use client";
import AdminCrud from "@/components/admin/AdminCrud";

const SEARCH = ["name", "slug"];

export default function VendorsAdmin() {
  return (
    <AdminCrud
      table="vendors"
      title="Vendors"
      orderBy="name"
      listColumns={["name", "slug"]}
      searchColumns={SEARCH}
      fields={[
        { name: "name", label: "Vendor Name", required: true },
        { name: "slug", label: "Slug (e.g. microsoft)", required: true },
        { name: "logo_url", label: "Logo URL" },
        { name: "description", label: "Description", type: "textarea" },
      ]}
    />
  );
}
