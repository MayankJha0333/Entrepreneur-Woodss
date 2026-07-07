import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import DOMPurify from "isomorphic-dompurify";
import { getPostById, getRelatedPosts } from "@/lib/data";
import { formatDate, readingTime, compactNumber, stripHtml } from "@/lib/format";
import PostCard, { CategoryChip } from "@/components/PostCard";
import ReadingProgress from "@/components/ReadingProgress";
import ShareButtons from "@/components/ShareButtons";
import { Reveal, Stagger, TextReveal, Parallax } from "@/components/Anim";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) return { title: "Story not found" };
  return {
    title: post.title,
    description: post.contentSnippet?.slice(0, 160) || stripHtml(post.content).slice(0, 160),
    openGraph: {
      title: post.title,
      description: post.contentSnippet?.slice(0, 160),
      images: post.thumbnail ? [post.thumbnail] : [],
      type: "article",
    },
  };
}

export default async function PostPage({ params }: Params) {
  const { id } = await params;
  const post = await getPostById(id, { incrementView: true });
  if (!post) notFound();

  const related = await getRelatedPosts(post);
  const cleanHtml = DOMPurify.sanitize(post.content || "");
  const mins = readingTime(post.content);

  return (
    <article className="pt-16">
      <ReadingProgress />

      <header className="mx-auto max-w-4xl px-4 pb-10 pt-12 sm:px-6">
        <Reveal y={16}>
          <div className="flex flex-wrap items-center gap-2">
            {(post.categories || []).slice(0, 4).map((c) => (
              <CategoryChip key={c} name={c} />
            ))}
          </div>
        </Reveal>
        <TextReveal
          as="h1"
          text={post.title}
          className="mt-5 block font-display text-3xl font-semibold leading-[1.12] tracking-tight sm:text-4xl lg:text-5xl"
        />
        <Reveal delay={0.4} y={18}>
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-950/55">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-950 font-display text-sm font-semibold text-paper">
              {(post.creator || "E")[0]}
            </span>
            <span className="font-semibold text-ink-950">{post.creator}</span>
            <span>·</span>
            <span>{formatDate(post.isoDate || post.createdAt)}</span>
            <span>·</span>
            <span>{mins} min read</span>
            <span>·</span>
            <span>{compactNumber(post.views)} views</span>
            {post.src && post.src !== "EW" && (
              <>
                <span>·</span>
                <span className="rounded-full bg-gold-500/20 px-2 py-0.5 text-xs font-semibold text-bark">
                  via {post.src}
                </span>
              </>
            )}
          </div>
        </Reveal>
      </header>

      {post.thumbnail && (
        <Reveal y={40} className="mx-auto max-w-5xl px-4 sm:px-6">
          <Parallax className="relative aspect-[16/8] rounded-2xl shadow-card-hover" speed={8}>
            <div className="relative h-[112%] w-full">
              <Image
                src={post.thumbnail}
                alt={post.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="rounded-2xl object-cover"
              />
            </div>
          </Parallax>
        </Reveal>
      )}

      <div id="article-content" className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {post.contentSnippet && (
          <p className="mb-8 border-l-3 border-crimson-500 pl-5 font-display text-xl font-medium italic leading-relaxed text-ink-900/80">
            {post.contentSnippet}
          </p>
        )}
        <div className="article-body" dangerouslySetInnerHTML={{ __html: cleanHtml }} />

        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-ink-950/10 pt-8">
          <ShareButtons title={post.title} />
          <Link
            href="/"
            className="text-sm font-semibold text-crimson-700 transition hover:text-crimson-500"
          >
            ← Back to all stories
          </Link>
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-ink-950/10 bg-sand/40">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <Reveal>
              <div className="section-rule">
                <h2 className="font-display text-3xl font-semibold">Related stories</h2>
              </div>
            </Reveal>
            <Stagger className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <PostCard key={p._id} post={p} />
              ))}
            </Stagger>
          </div>
        </section>
      )}
    </article>
  );
}
