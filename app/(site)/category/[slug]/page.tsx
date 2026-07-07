import Link from "next/link";
import type { Metadata } from "next";
import { getPostsByCategory, getAllCategories } from "@/lib/data";
import PostCard from "@/components/PostCard";
import { Reveal, Stagger, TextReveal } from "@/components/Anim";

export const dynamic = "force-dynamic";

type Params = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = decodeURIComponent(slug);
  return {
    title: `${category} — Latest Stories`,
    description: `The latest ${category} news and analysis from Entrepreneurs Woods.`,
  };
}

export default async function CategoryPage({ params, searchParams }: Params) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const category = decodeURIComponent(slug);
  const page = Math.max(1, parseInt(sp?.page || "1", 10));

  const [{ posts, total, totalPages }, categories] = await Promise.all([
    getPostsByCategory(category, page),
    getAllCategories(),
  ]);

  return (
    <div className="pt-16">
      <section className="grain relative overflow-hidden bg-ink-950 text-paper">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, #e02020 0%, transparent 65%)" }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal y={16}>
            <p className="kicker flex items-center gap-2 text-gold-400">
              <span className="inline-block h-px w-8 bg-gold-400" />
              Topic
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            text={category}
            className="mt-3 block font-display text-5xl font-semibold tracking-tight sm:text-6xl"
          />
          <Reveal delay={0.3} y={14}>
            <p className="mt-4 text-paper/60">
              {total} {total === 1 ? "story" : "stories"} in this topic
            </p>
          </Reveal>
        </div>
      </section>

      <div className="border-b border-ink-950/10 bg-paper/95 backdrop-blur">
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-4 sm:px-6 lg:px-8">
          {categories.map((c) => (
            <Link
              key={c.name}
              href={`/category/${encodeURIComponent(c.name)}`}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                c.name === category
                  ? "bg-crimson-500 text-white"
                  : "border border-ink-950/12 hover:border-crimson-500 hover:text-crimson-700"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {posts.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-display text-3xl font-semibold text-ink-950/60">
              No stories here yet.
            </p>
            <Link href="/" className="mt-4 inline-block font-semibold text-crimson-500 hover:underline">
              ← Back home
            </Link>
          </div>
        ) : (
          <Stagger className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </Stagger>
        )}

        {totalPages > 1 && (
          <div className="mt-16 flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={`/category/${encodeURIComponent(category)}?page=${p}`}
                className={`grid h-10 w-10 place-items-center rounded-full text-sm font-semibold transition ${
                  p === page
                    ? "bg-crimson-500 text-white"
                    : "border border-ink-950/15 hover:border-crimson-500 hover:text-crimson-700"
                }`}
              >
                {p}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
