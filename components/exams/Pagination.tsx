import Link from "next/link";

export default function Pagination({ basePath, page, total, pageSize, q }: {
  basePath: string; page: number; total: number; pageSize: number; q?: string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const btn = "rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold";
  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      {page > 1 ? <Link className={btn + " hover:border-[#65be08]"} href={href(page - 1)}>Previous</Link>
                : <span className={btn + " opacity-40"}>Previous</span>}
      <span className="text-sm text-slate-600">Page {page} of {pages}</span>
      {page < pages ? <Link className={btn + " hover:border-[#65be08]"} href={href(page + 1)}>Next</Link>
                    : <span className={btn + " opacity-40"}>Next</span>}
    </div>
  );
}
