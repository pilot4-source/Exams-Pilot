import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import AdminShell from "./AdminShell";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: sessionError,
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");
  if (sessionError) {
    console.error("Failed to validate the admin session:", sessionError.message);
    throw new Error("Unable to validate the admin session.");
  }

  const { data: isAdmin, error: adminCheckError } = await supabase.rpc("is_admin");
  if (adminCheckError) {
    console.error("Failed to verify admin access:", adminCheckError.message);
    throw new Error("Unable to verify admin access.");
  }

  if (!isAdmin) redirect("/");

  return <AdminShell>{children}</AdminShell>;
}
