# ExamsPilot Admin + Supabase (Roman Urdu steps)

1. Supabase par project banayein. Settings > API se URL, anon key aur service_role key copy karein.
2. `npm install @supabase/supabase-js @supabase/ssr`
3. `.env.local` mein add karein:
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...   (sirf seed ke waqt, baad mein hata dein, kabhi GitHub par na daalein)
4. Supabase > SQL Editor mein `supabase/schema.sql` ka poora content paste karke Run karein.
5. Supabase > Authentication > Users > Add user (apna email/password, Auto Confirm ON).
   Sign In / Providers mein "Allow new users to sign up" OFF karein.
6. Is zip ki files apne project mein copy karein (same folder paths):
   app/admin, components/admin, lib/supabase, scripts, supabase.
   Agar aap ke project mein data/ aur lib/data/ already hain to unhein overwrite na karein.
7. Data upload (ek baar): node --env-file=.env.local scripts/seed.mjs
8. npm run dev, phir http://localhost:3000/admin/login par login karein.
