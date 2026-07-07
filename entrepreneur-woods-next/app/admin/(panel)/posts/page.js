"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { formatDate, compactNumber } from "@/lib/format";

gsap.registerPlugin(useGSAP);

export default function AdminPostsPage() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null); // post pending delete confirm
  const listRef = useRef(null);
  const debounceRef = useRef(null);

  const load = useCallback(async (pageNum, term) => {
    setLoading(true);
    const params = new URLSearchParams({ page: pageNum, limit: 10 });
    if (term) params.set("q", term);
    const res = await fetch(`/api/posts?${params}`);
    const data = await res.json();
    setPosts(data.posts || []);
    setTotalPages(data.totalPages || 1);
    setTotal(data.total || 0);
    setLoading(false);
  }, []);

  useEffect(() => {
    load(page, q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const onSearch = (value) => {
    setQ(value);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      load(1, value);
    }, 350);
  };

  useGSAP(
    () => {
      if (!loading && posts.length && listRef.current) {
        gsap.fromTo(
          listRef.current.children,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.04,
            ease: "power2.out",
            overwrite: true,
            clearProps: "opacity,transform",
          }
        );
      }
    },
    { dependencies: [loading, posts] }
  );

  const confirmDelete = async () => {
    const post = deleting;
    setDeleting(null);
    const res = await fetch(`/api/posts/${post._id}`, { method: "DELETE" });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p._id !== post._id));
      setTotal((t) => t - 1);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker text-leaf-500">Content</p>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
            Posts <span className="text-forest-950/30">({total})</span>
          </h1>
        </div>
        <Link
          href="/admin/posts/new"
          className="rounded-full bg-forest-950 px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-forest-700"
        >
          + New post
        </Link>
      </div>

      {/* Search */}
      <div className="mt-6 flex items-center gap-3 rounded-2xl border border-forest-950/10 bg-white px-4 py-3 shadow-card focus-within:border-leaf-500">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" className="text-forest-950/40">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="M20 20L16.5 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          value={q}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search posts by title, snippet or topic…"
          className="w-full bg-transparent text-sm outline-none placeholder:text-forest-950/35"
        />
      </div>

      {/* List */}
      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton h-20 w-full" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-forest-950/15 py-20 text-center">
            <p className="font-display text-xl font-semibold text-forest-950/50">No posts found.</p>
          </div>
        ) : (
          <div ref={listRef} className="space-y-3">
            {posts.map((post) => (
              <div
                key={post._id}
                className="flex items-center gap-4 rounded-2xl border border-forest-950/8 bg-white p-3 shadow-card transition hover:shadow-card-hover"
              >
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-sand">
                  {post.thumbnail && (
                    <Image src={post.thumbnail} alt="" fill sizes="96px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {post.featured && (
                      <span className="rounded-full bg-amber-glow/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-bark">
                        Featured
                      </span>
                    )}
                    <span className="rounded-full bg-forest-950/5 px-2 py-0.5 text-[10px] font-semibold">{post.src}</span>
                  </div>
                  <h3 className="mt-1 truncate font-display text-[15px] font-semibold">{post.title}</h3>
                  <p className="mt-0.5 text-xs text-forest-950/50">
                    {(post.categories || []).slice(0, 3).join(", ")} · {formatDate(post.createdAt)} ·{" "}
                    {compactNumber(post.views)} views
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Link
                    href={`/post/${post._id}`}
                    target="_blank"
                    title="View"
                    className="grid h-9 w-9 place-items-center rounded-full text-forest-950/60 transition hover:bg-sand"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M2 12C4.5 7 8 4.5 12 4.5C16 4.5 19.5 7 22 12C19.5 17 16 19.5 12 19.5C8 19.5 4.5 17 2 12Z" stroke="currentColor" strokeWidth="1.7" />
                      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
                    </svg>
                  </Link>
                  <Link
                    href={`/admin/posts/${post._id}/edit`}
                    title="Edit"
                    className="grid h-9 w-9 place-items-center rounded-full text-forest-950/60 transition hover:bg-sand"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M4 20H8L19 9C20 8 20 6.5 19 5.5L18.5 5C17.5 4 16 4 15 5L4 16V20Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                      <path d="M13.5 6.5L17.5 10.5" stroke="currentColor" strokeWidth="1.7" />
                    </svg>
                  </Link>
                  <button
                    onClick={() => setDeleting(post)}
                    title="Delete"
                    className="grid h-9 w-9 place-items-center rounded-full text-ember transition hover:bg-ember/10"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M4 7H20M9 7V5C9 4.4 9.4 4 10 4H14C14.6 4 15 4.4 15 5V7M6 7L7 20C7 20.6 7.4 21 8 21H16C16.6 21 17 20.6 17 20L18 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`grid h-9 w-9 place-items-center rounded-full text-sm font-semibold transition ${
                p === page ? "bg-forest-950 text-paper" : "border border-forest-950/15 hover:border-leaf-500"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Delete confirm dialog */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <button className="absolute inset-0 bg-forest-950/60 backdrop-blur-sm" onClick={() => setDeleting(null)} aria-label="Cancel" />
          <div className="relative w-full max-w-sm rounded-2xl bg-paper p-6 shadow-card-hover">
            <h3 className="font-display text-xl font-semibold">Delete this post?</h3>
            <p className="mt-2 line-clamp-2 text-sm text-forest-950/60">“{deleting.title}”</p>
            <p className="mt-2 text-xs text-ember">This cannot be undone.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleting(null)}
                className="rounded-full border border-forest-950/15 px-5 py-2 text-sm font-medium transition hover:bg-sand"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="rounded-full bg-ember px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
