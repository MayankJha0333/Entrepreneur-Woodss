import Link from "next/link";
import Image from "next/image";
import { getHomeData, getSiteStats } from "@/lib/data";
import { formatDate, compactNumber } from "@/lib/format";
import PostCard, { CategoryChip } from "@/components/PostCard";
import Ticker from "@/components/Ticker";
import NewsletterForm from "@/components/NewsletterForm";
import { Reveal, Stagger, TextReveal, CountUp, Parallax, Magnetic } from "@/components/Anim";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ hero, latest, trending, categories }, stats] = await Promise.all([
    getHomeData(),
    getSiteStats(),
  ]);

  const gridPosts = latest.slice(0, 6);
  const morePosts = latest.slice(6, 12);

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="grain relative overflow-hidden bg-forest-950 pt-16 text-paper">
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #2fa36b 0%, transparent 65%)" }}
        />
        <div
          className="pointer-events-none absolute -bottom-52 -left-32 h-[30rem] w-[30rem] rounded-full opacity-20 blur-3xl"
          style={{ background: "radial-gradient(circle, #e8a33d 0%, transparent 65%)" }}
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-28 lg:pt-20 lg:px-8">
          <div>
            <Reveal y={20}>
              <p className="kicker flex items-center gap-2 text-leaf-400">
                <span className="inline-block h-px w-8 bg-leaf-400" />
                Featured Story
              </p>
            </Reveal>
            {hero && (
              <>
                <TextReveal
                  as="h1"
                  text={hero.title}
                  className="mt-5 block font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]"
                />
                <Reveal delay={0.5} y={24}>
                  <p className="mt-6 max-w-xl text-base leading-relaxed text-paper/65 sm:text-lg">
                    {hero.contentSnippet}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-paper/50">
                    <span className="font-medium text-paper/80">{hero.creator}</span>
                    <span>·</span>
                    <span>{formatDate(hero.isoDate || hero.createdAt)}</span>
                    <span>·</span>
                    <span>{compactNumber(hero.views)} views</span>
                  </div>
                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <Magnetic>
                      <Link
                        href={`/post/${hero._id}`}
                        className="group inline-flex items-center gap-3 rounded-full bg-leaf-500 px-7 py-3.5 font-semibold text-forest-950 transition-colors hover:bg-leaf-400"
                      >
                        Read the story
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="transition-transform duration-300 group-hover:translate-x-1">
                          <path d="M4 12H20M20 12L13 5M20 12L13 19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </Link>
                    </Magnetic>
                    <Magnetic>
                      <Link
                        href="/search"
                        className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-3.5 font-medium text-paper transition hover:border-leaf-400 hover:text-leaf-400"
                      >
                        Explore stories
                      </Link>
                    </Magnetic>
                  </div>
                </Reveal>
              </>
            )}
          </div>

          {hero?.thumbnail && (
            <Reveal delay={0.25} y={60} className="relative">
              <Parallax className="relative aspect-[4/3] rounded-2xl shadow-card-hover ring-1 ring-white/10" speed={10}>
                <div className="relative h-[112%] w-full">
                  <Image
                    src={hero.thumbnail}
                    alt={hero.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="rounded-2xl object-cover"
                  />
                </div>
              </Parallax>
              <div className="absolute -bottom-5 left-6 flex gap-2">
                {(hero.categories || []).slice(0, 3).map((c) => (
                  <Link
                    key={c}
                    href={`/category/${encodeURIComponent(c)}`}
                    className="rounded-full bg-paper px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-forest-950 shadow-card transition hover:bg-leaf-400"
                  >
                    {c}
                  </Link>
                ))}
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* ── Trending ticker ──────────────────────────────── */}
      <Ticker items={trending.slice(0, 6)} />

      {/* ── Stats band ───────────────────────────────────── */}
      <section className="border-b border-forest-950/10 bg-sand/60">
        <Stagger className="mx-auto grid max-w-7xl grid-cols-3 gap-6 px-4 py-10 sm:px-6 lg:px-8">
          {[
            { label: "Stories published", value: stats.posts },
            { label: "Total reads", value: stats.views },
            { label: "Topics covered", value: stats.categories },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <CountUp to={s.value} className="font-display text-3xl font-semibold text-forest-950 sm:text-5xl" />
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-widest text-forest-950/50 sm:text-xs">
                {s.label}
              </p>
            </div>
          ))}
        </Stagger>
      </section>

      {/* ── Latest + sidebar ─────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="section-rule">
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">Fresh from the woods</h2>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_320px]">
          <Stagger className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
            {gridPosts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </Stagger>

          <aside className="space-y-12">
            <Reveal>
              <div>
                <p className="kicker section-rule text-ember">Most read</p>
                <div className="mt-6 space-y-6">
                  {trending.slice(0, 5).map((post, i) => (
                    <Link key={post._id} href={`/post/${post._id}`} className="group flex gap-4">
                      <span className="font-display text-3xl font-semibold leading-none text-forest-950/15 transition-colors group-hover:text-leaf-500">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3 className="title-link line-clamp-2 font-display text-[15px] font-semibold leading-snug">
                          {post.title}
                        </h3>
                        <p className="mt-1 text-xs text-forest-950/45">{compactNumber(post.views)} views</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal>
              <div>
                <p className="kicker section-rule text-leaf-500">Browse topics</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <Link
                      key={c.name}
                      href={`/category/${encodeURIComponent(c.name)}`}
                      className="rounded-full border border-forest-950/12 px-3.5 py-1.5 text-sm font-medium transition hover:border-leaf-500 hover:bg-leaf-500/10 hover:text-forest-700"
                    >
                      {c.name} <span className="text-forest-950/35">{c.count}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal>
              <div className="grain relative overflow-hidden rounded-2xl bg-forest-950 p-7 text-paper">
                <p className="kicker text-leaf-400">The Sunday Dispatch</p>
                <h3 className="mt-3 font-display text-2xl font-semibold leading-tight">
                  The week's best stories, in one email.
                </h3>
                <NewsletterForm compact />
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      {/* ── More stories ─────────────────────────────────── */}
      {morePosts.length > 0 && (
        <section className="border-t border-forest-950/10 bg-sand/40">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <Reveal>
              <div className="section-rule">
                <h2 className="font-display text-3xl font-semibold sm:text-4xl">Keep exploring</h2>
              </div>
            </Reveal>
            <Stagger className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {morePosts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {/* ── Newsletter CTA ───────────────────────────────── */}
      <section className="grain relative overflow-hidden bg-forest-950 text-paper">
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-96 w-[50rem] -translate-x-1/2 opacity-20 blur-3xl"
          style={{ background: "radial-gradient(ellipse, #2fa36b 0%, transparent 65%)" }}
        />
        <div className="relative mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
          <Reveal>
            <p className="kicker text-leaf-400">Join 10,000+ founders & operators</p>
            <TextReveal
              as="h2"
              text="Never miss a story that matters."
              className="mt-4 block font-display text-4xl font-semibold sm:text-5xl"
            />
            <div className="mx-auto mt-8 flex justify-center">
              <NewsletterForm compact />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
