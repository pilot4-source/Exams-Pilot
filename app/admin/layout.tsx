"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createSupabaseBrowserClient();
  const router = useRouter();
  const pathname = usePathname();
  const isLogin = pathname === "/admin/login";
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session && !isLogin) router.replace("/admin/login");
      else setReady(true);
    });
  }, [isLogin, router]);

  if (!ready) return <p className="p-6">Loading...</p>;
  if (isLogin) return <>{children}</>;

  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  return (
    <div className="mx-auto max-w-6xl p-6">
      <nav className="mb-6 flex flex-wrap items-center gap-5 border-b pb-3">
        <Link href="/admin/vendors" className="font-medium">Vendors</Link>
        <Link href="/admin/exams" className="font-medium">Exams</Link>
        <Link href="/admin/blogs" className="font-medium">Blogs</Link>
        <button onClick={logout} className="ml-auto text-red-600">Logout</button>
      </nav>
      {children}
    </div>
  );
}
