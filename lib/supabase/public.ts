import { createClient } from "@supabase/supabase-js";

// Public pages (blog, exams) par data padhne ke liye. Sirf read hota hai (RLS).
export const supabasePublic = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
