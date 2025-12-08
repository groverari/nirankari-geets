"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      name: form.get("name")?.toString(),
      email: form.get("email")?.toString(),
      password: form.get("password")?.toString(),
    };

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Registration failed");
      return;
    }

    router.push("/auth/login");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
      <div className="w-full max-w-md space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4 border border-slate-800 p-6 rounded-lg">
          <h1 className="text-2xl font-semibold text-center">Create Account</h1>

          <input name="name" type="text" placeholder="Name *" required className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded" />
          <input name="email" type="email" placeholder="Email" className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded" />
          <input name="password" type="password" placeholder="Password" className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded" />

          {error && <p className="text-rose-400 text-sm">{error}</p>}

          <button type="submit" className="w-full bg-slate-100 text-slate-900 py-2 rounded hover:bg-white">
            Sign Up
          </button>
        </form>

        <div className="text-center">
          <p className="text-sm text-slate-400">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-slate-200 underline hover:text-white">
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

