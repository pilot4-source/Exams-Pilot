import "server-only";

import type { User } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export class SupabaseAuthError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "SupabaseAuthError";
  }
}

export async function getVerifiedSupabaseUser(): Promise<User | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    if (error.name === "AuthSessionMissingError" || error.status === 401) {
      return null;
    }
    throw new SupabaseAuthError("Unable to verify the Supabase session.", 503);
  }

  if (!data.user?.email || !data.user.email_confirmed_at) {
    return null;
  }
  return data.user;
}
