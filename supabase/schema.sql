-- Supabase > SQL Editor mein paste karke Run karein
-- (Agar pehle wala vendors/exams/blogs bana chuke hain to pehle yeh 3 lines chalayein)
drop table if exists exams cascade;
drop table if exists vendors cascade;
drop table if exists blogs cascade;

create table vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  description text,
  created_at timestamptz default now()
);

create table exams (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors(id) on delete cascade,
  slug text not null,
  exam_title text not null,
  exam_code text not null,
  exam_name text,
  certification text,
  price numeric(10,2) default 0,
  review_count int default 0,
  update_date text,
  total_questions int default 0,
  formats text[] default '{PDF}',
  created_at timestamptz default now(),
  unique (vendor_id, slug)
);
create index exams_vendor_idx on exams (vendor_id);
create index exams_code_idx on exams (exam_code);

create table blogs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  category text,
  author text default 'ExamsPilot Team',
  date date default current_date,
  read_time text,
  image text,
  meta_title text,
  meta_description text,
  keywords text[] default '{}',
  content jsonb default '[]',
  created_at timestamptz default now()
);

alter table vendors enable row level security;
alter table exams   enable row level security;
alter table blogs   enable row level security;

create policy "public read" on vendors for select using (true);
create policy "public read" on exams   for select using (true);
create policy "public read" on blogs   for select using (true);

create policy "admin write" on vendors for all to authenticated using (true) with check (true);
create policy "admin write" on exams   for all to authenticated using (true) with check (true);
create policy "admin write" on blogs   for all to authenticated using (true) with check (true);
