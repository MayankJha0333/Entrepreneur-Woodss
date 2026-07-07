"use client";

import { useState } from "react";

export default function NewsletterForm({ compact = false }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState({ status: "idle", message: "" });

  const submit = async (e) => {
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
      setState({ status: "error", message: err.message });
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
          className={`w-full rounded-full border px-5 py-3 text-sm outline-none transition focus:border-leaf-500 ${
            compact
              ? "border-white/15 bg-white/5 text-paper placeholder:text-paper/30"
              : "border-forest-950/15 bg-white text-forest-950 placeholder:text-forest-950/35"
          }`}
        />
        <button
          type="submit"
          disabled={state.status === "loading"}
          className="shrink-0 rounded-full bg-leaf-500 px-5 py-3 text-sm font-semibold text-forest-950 transition hover:bg-leaf-400 disabled:opacity-60"
        >
          {state.status === "loading" ? "…" : "Subscribe"}
        </button>
      </form>
      {state.message && (
        <p className={`mt-3 text-sm ${state.status === "error" ? "text-ember" : "text-leaf-500"}`}>
          {state.message}
        </p>
      )}
    </div>
  );
}
