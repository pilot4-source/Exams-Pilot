"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import RichTextEditor from "@/components/admin/RichTextEditor";
import { uploadBlogImage } from "@/lib/admin/upload-blog-image";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "number" | "date" | "select" | "csv" | "json" | "image" | "richtext";
  required?: boolean;
  options?: { value: string; label: string }[];
};

type Props = {
  table: string;
  title: string;
  fields: Field[];
  listColumns: string[];        // table mein jo columns dikhane hain
  searchColumns?: string[];     // in columns mein search hoga
  orderBy?: string;
  select?: string;              // default "*"
  labels?: Record<string, (row: Row) => string>; // list mein custom text (jaise vendor ka naam)
};

type Row = Record<string, unknown>;
const PAGE_SIZE = 25;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sectionsToHtml(value: unknown): string {
  let sections = value;
  if (typeof sections === "string") {
    const rawValue = sections;
    try {
      sections = JSON.parse(sections);
    } catch {
      return `<p>${escapeHtml(rawValue)}</p>`;
    }
  }
  if (!Array.isArray(sections)) return "";

  return sections
    .map((section: unknown) => {
      if (typeof section === "string") {
        return `<p>${escapeHtml(section)}</p>`;
      }
      if (!section || typeof section !== "object" || Array.isArray(section)) {
        return "";
      }

      const sectionData = section as Record<string, unknown>;

      const heading =
        typeof sectionData.heading === "string"
          ? sectionData.heading
          : typeof sectionData.title === "string"
            ? sectionData.title
            : "";
      const rawParagraphs =
        sectionData.paragraphs ??
        sectionData.paragraph ??
        sectionData.body ??
        sectionData.text;
      const paragraphs = Array.isArray(rawParagraphs)
        ? rawParagraphs.filter(
            (item): item is string => typeof item === "string"
          )
        : typeof rawParagraphs === "string"
          ? [rawParagraphs]
          : [];

      return [
        heading ? `<h2>${escapeHtml(heading)}</h2>` : "",
        ...paragraphs.map(
          (paragraph) =>
            `<p>${escapeHtml(paragraph).replace(/\r?\n/g, "<br>")}</p>`
        ),
      ].join("");
    })
    .join("");
}

function toForm(field: Field, value: unknown): string {
  if (value === null || value === undefined) return "";
  if (field.type === "csv") return Array.isArray(value) ? value.join(", ") : "";
  if (field.type === "json") return JSON.stringify(value, null, 2) ?? "";
  if (field.type === "richtext") return String(value);
  return String(value);
}

function fromForm(field: Field, value: string): unknown {
  if (field.type === "number") return value === "" ? null : Number(value);
  if (field.type === "csv") return value.split(",").map((s) => s.trim()).filter(Boolean);
  if (field.type === "json") return value.trim() ? JSON.parse(value) : [];
  if (field.type === "richtext") return value;
  if (field.type === "date") return value || null;
  return value === "" ? null : value;
}

export default function AdminCrud({
  table, title, fields, listColumns, searchColumns = [], orderBy = "created_at",
  select = "*", labels = {},
}: Props) {
  // The generated Supabase types cannot model AdminCrud's runtime-selected table.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = createSupabaseBrowserClient() as any;
  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null); // "new" ya row id
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("new") !== "1") return;

    setForm(Object.fromEntries(fields.map((field) => [field.name, ""])));
    setEditingId("new");
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }, [fields]);

  const uploadImage = async (fieldName: string, file: File) => {
    setUploading(fieldName);
    try {
      const publicUrl = await uploadBlogImage(file);
      setForm((p) => ({ ...p, [fieldName]: publicUrl }));
      toast.success("Image upload ho gayi");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload nahi hui"
      );
    } finally {
      setUploading(null);
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    let q = supabase
      .from(table)
      .select(select, { count: "exact" })
      .order(orderBy, { ascending: false })
      .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

    if (query && searchColumns.length) {
      const term = query.replace(/[,()%]/g, " ").trim();
      q = q.or(searchColumns.map((c) => `${c}.ilike.%${term}%`).join(","));
    }

    const { data, error, count } = await q;
    if (error) toast.error(error.message);
    setRows((data as unknown as Row[]) ?? []);
    setTotal(count ?? 0);
    setLoading(false);
  }, [supabase, table, select, orderBy, page, query, searchColumns]);

  useEffect(() => { load(); }, [load]);

  const openNew = () => {
    setForm(Object.fromEntries(fields.map((f) => [f.name, ""])));
    setEditingId("new");
  };
  const openEdit = (row: Row) => {
    if (typeof row.id !== "string") {
      toast.error("Unable to edit a record without an id.");
      return;
    }

    setForm(
      Object.fromEntries(
        fields.map((f) => [
          f.name,
          f.type === "richtext" && !row[f.name]
            ? sectionsToHtml(row.content)
            : toForm(f, row[f.name]),
        ])
      )
    );
    setEditingId(row.id);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Row = {};
      for (const f of fields) payload[f.name] = fromForm(f, form[f.name] ?? "");
      const { error } =
        editingId === "new"
          ? await supabase.from(table).insert(payload)
          : await supabase.from(table).update(payload).eq("id", editingId);
      if (error) throw error;
      toast.success("Saved");
      setEditingId(null);
      load();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Save nahi hua (JSON check karein)"
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: Row) => {
    if (typeof row.id !== "string") {
      toast.error("Unable to delete a record without an id.");
      return;
    }
    if (!confirm("Pakka delete karna hai?")) return;
    const { error } = await supabase.from(table).delete().eq("id", row.id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    load();
  };

  const input = "w-full rounded border border-slate-300 px-3 py-2 text-sm";
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title} <span className="text-base font-normal text-slate-500">({total})</span></h1>
        <button onClick={openNew} className="rounded bg-[#229d13] px-4 py-2 text-white">+ Add New</button>
      </div>

      {searchColumns.length > 0 && (
        <form
          onSubmit={(e) => { e.preventDefault(); setPage(0); setQuery(search); }}
          className="mb-4 flex gap-2"
        >
          <input className={input + " max-w-sm"} placeholder="Search..." value={search}
            onChange={(e) => setSearch(e.target.value)} />
          <button className="rounded border px-4 py-2">Search</button>
          {query && (
            <button type="button" className="rounded border px-4 py-2"
              onClick={() => { setSearch(""); setQuery(""); setPage(0); }}>Clear</button>
          )}
        </form>
      )}

      <div className="overflow-x-auto rounded border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100">
            <tr>
              {listColumns.map((c) => (
                <th key={c} className="px-3 py-2 capitalize">{c.replace(/_/g, " ")}</th>
              ))}
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-3 py-6 text-center" colSpan={listColumns.length + 1}>Loading...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="px-3 py-6 text-center text-slate-500" colSpan={listColumns.length + 1}>Koi record nahi mila</td></tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={typeof row.id === "string" ? row.id : index}
                  className="border-t"
                >
                  {listColumns.map((c) => (
                    <td key={c} className="max-w-[280px] truncate px-3 py-2">
                      {labels[c] ? labels[c](row) : String(row[c] ?? "")}
                    </td>
                  ))}
                  <td className="space-x-3 whitespace-nowrap px-3 py-2">
                    <button onClick={() => openEdit(row)} className="text-blue-600">Edit</button>
                    <button onClick={() => remove(row)} className="text-red-600">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <span>Page {page + 1} / {pages}</span>
        <div className="space-x-2">
          <button disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded border px-3 py-1 disabled:opacity-40">Prev</button>
          <button disabled={page + 1 >= pages} onClick={() => setPage(page + 1)} className="rounded border px-3 py-1 disabled:opacity-40">Next</button>
        </div>
      </div>

      {editingId && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4">
          <form onSubmit={save} className="my-8 w-full max-w-2xl space-y-4 rounded bg-white p-6">
            <h2 className="text-xl font-semibold">{editingId === "new" ? "Add" : "Edit"} — {title}</h2>
            {fields.map((f) => (
              <div key={f.name}>
                <label className="mb-1 block text-sm font-medium">{f.label}</label>
                {f.type === "richtext" ? (
                  <RichTextEditor
                    value={form[f.name] ?? ""}
                    onChange={(value) =>
                      setForm((current) => ({ ...current, [f.name]: value }))
                    }
                  />
                ) : f.type === "image" ? (
                  <div className="space-y-2">
                    <input
                      className={input}
                      placeholder="Upload karein ya /blogs/file.jpg likhein"
                      value={form[f.name] ?? ""}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadImage(f.name, file);
                      }}
                    />
                    {uploading === f.name && <p className="text-xs text-slate-500">Uploading...</p>}
                    {form[f.name] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={form[f.name]} alt="preview" className="h-24 rounded border object-cover" />
                    )}
                  </div>
                ) : f.type === "textarea" || f.type === "json" ? (
                  <textarea
                    className={input + (f.type === "json" ? " font-mono" : "")}
                    rows={f.type === "json" ? 10 : 4}
                    required={f.required}
                    value={form[f.name] ?? ""}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  />
                ) : f.type === "select" ? (
                  <select className={input} required={f.required} value={form[f.name] ?? ""}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}>
                    <option value="">-- select --</option>
                    {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : (
                  <input
                    className={input}
                    type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                    step={f.type === "number" ? "any" : undefined}
                    required={f.required}
                    value={form[f.name] ?? ""}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  />
                )}
                {f.type === "csv" && <p className="mt-1 text-xs text-slate-500">Comma se alag karein</p>}
              </div>
            ))}
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setEditingId(null)} className="rounded border px-4 py-2">Cancel</button>
              <button disabled={saving} className="rounded bg-[#229d13] px-4 py-2 text-white disabled:opacity-60">
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
