"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const form = new FormData(e.currentTarget);
    const email = form.get("email")?.toString();
    const password = form.get("password")?.toString();

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError("Invalid email or password");
      return;
    }

    router.push("/library");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
      <div className="w-full max-w-md space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4 border border-slate-800 p-6 rounded-lg">
          <h1 className="text-2xl font-semibold text-center">Log In</h1>

          <input name="email" type="email" placeholder="Email" className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded" />
          <input name="password" type="password" placeholder="Password" className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded" />

          {error && <p className="text-rose-400 text-sm">{error}</p>}

          <button type="submit" className="w-full bg-slate-100 text-slate-900 py-2 rounded hover:bg-white">
            Log In
          </button>
        </form>

        <div className="text-center">
          <p className="text-sm text-slate-400">
            Don't have an account?{" "}
            <Link href="/auth/register" className="text-slate-200 underline hover:text-white">
              Create one here
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

