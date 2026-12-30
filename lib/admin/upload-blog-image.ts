"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export async function uploadBlogImage(file: File): Promise<string> {
  const extension = (file.name.split(".").pop() || "jpg")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "image";
  const path = `${Date.now()}-${base}.${extension || "jpg"}`;
  const supabase = createSupabaseBrowserClient();
  const { error } = await supabase.storage
    .from("blog-images")
    .upload(path, file, { cacheControl: "31536000", upsert: false });

  if (error) throw error;

  return supabase.storage.from("blog-images").getPublicUrl(path).data.publicUrl;
}
