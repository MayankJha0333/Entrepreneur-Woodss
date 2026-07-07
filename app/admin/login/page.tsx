"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Logo from "@/components/Logo";

gsap.registerPlugin(useGSAP);

export default function AdminLoginPage() {
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useGSAP(
    () => {
      gsap.from(cardRef.current, { opacity: 0, y: 48, scale: 0.97, duration: 0.9, ease: "power3.out" });
      gsap.from(".login-field", { opacity: 0, y: 20, stagger: 0.1, delay: 0.3, duration: 0.6, ease: "power3.out" });
    },
    { scope: cardRef }
  );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed.");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
      gsap.fromTo(cardRef.current, { x: -8 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" });
      setLoading(false);
    }
  };

  return (
    <div className="grain relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-4">
      <div
        className="pointer-events-none absolute -left-32 top-0 h-[30rem] w-[30rem] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #e02020 0%, transparent 65%)" }}
      />
      <div
        className="pointer-events-none absolute -bottom-40 -right-24 h-[26rem] w-[26rem] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #f2a71b 0%, transparent 65%)" }}
      />

      <div ref={cardRef} className="relative w-full max-w-md rounded-3xl bg-paper p-8 shadow-card-hover sm:p-10">
        <Logo />
        <h1 className="mt-8 font-display text-3xl font-semibold">Welcome back.</h1>
        <p className="mt-2 text-sm text-ink-950/55">
          Sign in to manage stories, feeds and settings.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <div className="login-field">
            <label className="text-xs font-semibold uppercase tracking-widest text-ink-950/50">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="mt-1.5 w-full rounded-xl border border-ink-950/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-crimson-500 focus:ring-2 focus:ring-crimson-500/25"
            />
          </div>
          <div className="login-field">
            <label className="text-xs font-semibold uppercase tracking-widest text-ink-950/50">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-ink-950/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-crimson-500 focus:ring-2 focus:ring-crimson-500/25"
            />
          </div>
          {error && <p className="text-sm font-medium text-ember">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="login-field w-full rounded-xl bg-crimson-500 py-3.5 font-semibold text-white transition hover:bg-crimson-400 disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
