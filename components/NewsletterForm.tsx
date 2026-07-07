"use client";

import { useState, type FormEvent } from "react";

export default function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<{ status: string; message: string }>({ status: "idle", message: "" });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setState({ status: "loading", message: "" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setState({ status: "success", message: data.message });
      setEmail("");
    } catch (err) {
      setState({ status: "error", message: err instanceof Error ? err.message : "Something went wrong." });
    }
  };

  return (
    <div>
      <form onSubmit={submit} className={`flex gap-2 ${compact ? "mt-4" : "mt-6"} max-w-md`}>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={`w-full rounded-full border px-5 py-3 text-sm outline-none transition focus:border-crimson-500 ${
            compact
              ? "border-white/15 bg-white/5 text-paper placeholder:text-paper/30"
              : "border-ink-950/15 bg-white text-ink-950 placeholder:text-ink-950/35"
          }`}
        />
        <button
          type="submit"
          disabled={state.status === "loading"}
          className="shrink-0 rounded-full bg-crimson-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-crimson-400 disabled:opacity-60"
        >
          {state.status === "loading" ? "…" : "Subscribe"}
        </button>
      </form>
      {state.message && (
        <p className={`mt-3 text-sm ${state.status === "error" ? "text-ember" : "text-crimson-400"}`}>
          {state.message}
        </p>
      )}
    </div>
  );
}
