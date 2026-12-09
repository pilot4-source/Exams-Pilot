// Chalane ka tareeqa:  node --env-file=.env.local scripts/seed.mjs
// .env.local mein NEXT_PUBLIC_SUPABASE_URL aur SUPABASE_SERVICE_ROLE_KEY hona chahiye
import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const chunk = (arr, n) => Array.from({ length: Math.ceil(arr.length / n) }, (_, i) => arr.slice(i * n, i * n + n));
const fail = (what, error) => { console.error(`${what} FAILED:`, error.message); process.exit(1); };

// ---------- 1. Vendors ----------
const exams = read("./lib/data/exam.json").exams;

const names = {}; // vendor slug -> naam (follower field, trim karke)
for (const e of exams) {
  const slug = e.vendor.trim();
  if (!names[slug]) names[slug] = (e.follower || slug).trim();
}
const vendorRows = Object.entries(names).map(([slug, name]) => ({ slug, name }));

for (const part of chunk(vendorRows, 200)) {
  const { error } = await supabase.from("vendors").upsert(part, { onConflict: "slug" });
  if (error) fail("vendors", error);
}
console.log(`Vendors: ${vendorRows.length}`);

// ---------- 2. Exams ----------
const { data: vendors, error: vErr } = await supabase.from("vendors").select("id,slug");
if (vErr) fail("vendors read", vErr);
const vendorId = Object.fromEntries(vendors.map((v) => [v.slug, v.id]));

const seen = new Set();
const examRows = [];
for (const e of exams) {
  const vid = vendorId[e.vendor.trim()];
  const key = `${vid}|${e.slug}`;
  if (seen.has(key)) continue; // duplicate (vendor+slug) chhod do
  seen.add(key);
  examRows.push({
    vendor_id: vid,
    slug: e.slug,
    exam_title: e.examtitle,
    exam_code: e.examcode,
    exam_name: e.examname,
    certification: e.examcertification,
    price: e.price,
    review_count: e.review,
    update_date: e.updateDate,
    total_questions: e.totalQuestions,
    formats: Array.isArray(e.formats) ? e.formats : ["PDF"],
  });
}
for (const part of chunk(examRows, 500)) {
  const { error } = await supabase.from("exams").upsert(part, { onConflict: "vendor_id,slug" });
  if (error) fail("exams", error);
}
console.log(`Exams: ${examRows.length} (duplicates skipped: ${exams.length - examRows.length})`);

// ---------- 3. Blogs ----------
const blogRows = read("./data/blogs.json").map((b) => ({
  title: b.title, slug: b.slug, excerpt: b.excerpt, category: b.category,
  author: b.author, date: b.date, read_time: b.readTime, image: b.image,
  meta_title: b.metaTitle, meta_description: b.metaDescription,
  keywords: b.keywords, content: b.content,
}));
const { error: bErr } = await supabase.from("blogs").upsert(blogRows, { onConflict: "slug" });
if (bErr) fail("blogs", bErr);
console.log(`Blogs: ${blogRows.length}`);
console.log("Done.");
