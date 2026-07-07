"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import PostCard from "@/components/PostCard";

gsap.registerPlugin(useGSAP);

export default function SearchClient({ initialCategories = [] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQ = searchParams.get("q") || "";

  const [q, setQ] = useState(initialQ);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const gridRef = useRef(null);
  const debounceRef = useRef(null);

  const runSearch = useCallback(async (term) => {
    if (!term.trim()) {
      setResults(null);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/posts?q=${encodeURIComponent(term)}&limit=24`);
      const data = await res.json();
      setResults(data.posts || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // search on load if ?q= present
  useEffect(() => {
    if (initialQ) runSearch(initialQ);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQ]);

  const onChange = (value) => {
    setQ(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      router.replace(value ? `/search?q=${encodeURIComponent(value)}` : "/search", { scroll: false });
      runSearch(value);
    }, 350);
  };

  useGSAP(
    () => {
      if (results?.length && gridRef.current) {
        gsap.fromTo(
          gridRef.current.children,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.05,
            ease: "power3.out",
            overwrite: true,
            clearProps: "opacity,transform",
          }
        );
      }
    },
    { dependencies: [results] }
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      {/* Search input */}
      <div className="mx-auto max-w-3xl pt-14">
        <div className="flex items-center gap-3 border-b-2 border-forest-950 pb-4">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="shrink-0 text-forest-950/40">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20L16.5 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            autoFocus
            value={q}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Search stories, topics, founders…"
            className="w-full bg-transparent font-display text-2xl font-medium outline-none placeholder:text-forest-950/30 sm:text-4xl"
          />
          {loading && (
            <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-forest-950/20 border-t-leaf-500" />
          )}
        </div>

        {!results && (
          <div className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-forest-950/45">
              Popular topics
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {initialCategories.map((c) => (
                <button
                  key={c.name}
                  onClick={() => onChange(c.name)}
                  className="rounded-full border border-forest-950/12 px-4 py-1.5 text-sm font-medium transition hover:border-leaf-500 hover:bg-leaf-500/10 hover:text-forest-700"
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {results && (
        <div className="mt-14">
          <p className="section-rule text-sm font-medium text-forest-950/55">
            {results.length} {results.length === 1 ? "result" : "results"} for “{q}”
          </p>
          {results.length > 0 ? (
            <div ref={gridRef} className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          ) : (
            !loading && (
              <div className="py-20 text-center">
                <p className="font-display text-3xl font-semibold text-forest-950/50">
                  Nothing found in the woods.
                </p>
                <p className="mt-2 text-forest-950/50">Try a different keyword or browse a topic.</p>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
