-- Supabase > SQL Editor mein paste karke Run karein (blog images ke liye bucket)
insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do nothing;

create policy "public read blog images" on storage.objects
  for select using (bucket_id = 'blog-images');

create policy "admin upload blog images" on storage.objects
  for insert to authenticated with check (bucket_id = 'blog-images');

create policy "admin update blog images" on storage.objects
  for update to authenticated using (bucket_id = 'blog-images');

create policy "admin delete blog images" on storage.objects
  for delete to authenticated using (bucket_id = 'blog-images');
