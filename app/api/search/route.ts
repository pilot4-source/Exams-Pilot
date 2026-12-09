import { NextResponse } from "next/server";
import type { Exam } from "@/lib/catalog";
import { searchCandidatesDb } from "@/lib/catalog-db";

function norm(v: unknown) {
  return String(v ?? "").toLowerCase().trim();
}

export async function GET(req: Request) {
  const q = norm(new URL(req.url).searchParams.get("q"));
  if (!q) return NextResponse.json({ results: [] });

  const qStrip = q.replace(/[^a-z0-9]/g, "");

  // rank exact/startsWith higher than contains
  const score = (e: Exam) => {
    const fields = {
      code: norm(e.examcode),
      title: norm(e.examtitle),
      name: norm(e.examname),
      slug: norm(e.slug),
      vslug: norm(e.vendor),
      vname: norm(e.follower),
      follower: norm(e.follower),
    };

    const sCode = fields.code.replace(/[^a-z0-9]/g, "");
    const sSlug = fields.slug.replace(/[^a-z0-9]/g, "");

    if (
      fields.code === q ||
      fields.slug === q ||
      fields.vslug === q ||
      (qStrip && sCode === qStrip) ||
      (qStrip && sSlug === qStrip)
    ) return 0;

    if (
      fields.code.startsWith(q) ||
      fields.title.startsWith(q) ||
      fields.name.startsWith(q) ||
      (qStrip && sCode.startsWith(qStrip))
    ) return 1;

    if (
      fields.title.includes(q) ||
      fields.name.includes(q) ||
      fields.vname.includes(q) ||
      fields.vslug.includes(q) ||
      fields.slug.includes(q) ||
      fields.follower.includes(q) ||
      (qStrip && sCode.includes(qStrip)) ||
      (qStrip && sSlug.includes(qStrip))
    ) return 2;

    return 99; // no match
  };

  const candidates = await searchCandidatesDb(q);

  const results = candidates
    .map(e => ({ e, s: score(e) }))
    .filter(x => x.s !== 99)
    .sort((a, b) => a.s - b.s)
    .slice(0, 12)
    .map(({ e }) => ({
      kind: "exam" as const,
      slug: e.slug,
      examcode: e.examcode,
      title: e.examtitle || e.examname,
      vendor: e.follower || e.vendor,
      vendorSlug: e.vendor,
      href: `/exams/${e.vendor}/${e.slug}`, // Fixed to include vendor
    }));

  return NextResponse.json({ results });
}
