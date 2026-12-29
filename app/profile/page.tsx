"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const card = "rounded-xl border bg-white p-5";
const btn = "rounded-lg bg-[#229d13] px-4 py-2 text-sm text-white";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    createSupabaseBrowserClient().auth.getUser().then(({ data }) => {
      if (!data.user) return router.replace("/login?next=/profile");
      setUser(data.user);
      setName(data.user.user_metadata?.full_name || "");
      setPhone(data.user.user_metadata?.phone || "");
    });
  }, [router]);

  if (!user) return <p className="p-10 text-center">Loading...</p>;

  const save = async () => {
    const { error } = await createSupabaseBrowserClient().auth.updateUser({
      data: { full_name: name.trim(), phone: phone.trim() },
    });
    setMsg(error ? error.message : "Profile saved.");
  };

  const changePassword = async () => {
    const { error } = await createSupabaseBrowserClient().auth.updateUser({ password });
    setMsg(error ? error.message : "Password changed.");
    if (!error) setPassword("");
  };

  const signOut = async () => {
    await createSupabaseBrowserClient().auth.signOut();
    localStorage.removeItem("auth_session");
    window.location.href = "/";
  };

  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Profile</h1>
        <button onClick={signOut} className="rounded-lg border px-4 py-2 text-sm text-red-600">Sign Out</button>
      </div>
      {msg && <p className="rounded-lg bg-green-50 p-3 text-sm">{msg}</p>}

      <section className={card + " space-y-3"}>
        <h2 className="font-semibold">Personal Information</h2>
        <p className="text-sm">Email: {user.email}</p>
        <p className="text-sm">Account Created: {new Date(user.created_at).toLocaleDateString()}</p>
        <input className="w-full rounded border px-3 py-2" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <button onClick={save} className={btn}>Save</button>
      </section>

      <section className={card}>
        <h2 className="font-semibold">My Purchased Exams</h2>
        <p className="mt-2 text-sm text-gray-500">No purchased exams yet.</p>
      </section>

      <section className={card + " space-y-3"}>
        <h2 className="font-semibold">Account Security</h2>
        <input type="password" className="w-full rounded border px-3 py-2" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button onClick={changePassword} className={btn}>Change Password</button>
      </section>
    </main>
  );
}