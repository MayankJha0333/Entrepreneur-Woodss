import Link from "next/link";
import Image from "next/image";
import { formatDate, compactNumber } from "@/lib/format";
import type { PostDoc } from "@/lib/types";

export function CategoryChip({ name, dark = false }: { name: string; dark?: boolean }) {
  return (
    <Link
      href={`/category/${encodeURIComponent(name)}`}
      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider transition ${
        dark
          ? "bg-white/10 text-crimson-300 hover:bg-crimson-500 hover:text-white"
          : "bg-ink-950/5 text-crimson-700 hover:bg-crimson-500 hover:text-white"
      }`}
    >
      {name}
    </Link>
  );
}

export default function PostCard({ post, variant = "default" }: { post: PostDoc; variant?: "default" | "row" }) {
  const href = `/post/${post._id}`;

  if (variant === "row") {
    return (
      <article className="group flex gap-4">
        <Link href={href} className="zoom-frame relative block h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-sand">
          {post.thumbnail && (
            <Image src={post.thumbnail} alt={post.title} fill sizes="112px" className="object-cover" />
          )}
        </Link>
        <div className="min-w-0">
          <Link href={href}>
            <h3 className="title-link line-clamp-2 font-display text-[15px] font-semibold leading-snug">
              {post.title}
            </h3>
          </Link>
          <p className="mt-1.5 text-xs text-ink-950/50">
            {post.creator} · {formatDate(post.isoDate || post.createdAt)}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col">
      <Link href={href} className="zoom-frame relative block aspect-[16/10] overflow-hidden rounded-xl bg-sand shadow-card transition-shadow duration-500 group-hover:shadow-card-hover">
        {post.thumbnail && (
          <Image
            src={post.thumbnail}
            alt={post.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        )}
        {post.views > 0 && (
          <span className="absolute bottom-2 right-2 rounded-full bg-ink-950/70 px-2 py-0.5 text-[10px] font-medium text-paper backdrop-blur-sm">
            {compactNumber(post.views)} views
          </span>
        )}
      </Link>
      <div className="flex grow flex-col pt-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(post.categories || []).slice(0, 2).map((c) => (
            <CategoryChip key={c} name={c} />
          ))}
        </div>
        <Link href={href} className="mt-2.5">
          <h3 className="title-link line-clamp-2 font-display text-lg font-semibold leading-snug">
            {post.title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-950/60">
          {post.contentSnippet}
        </p>
        <p className="mt-auto pt-3 text-xs font-medium text-ink-950/45">
          {post.creator} · {formatDate(post.isoDate || post.createdAt)}
        </p>
      </div>
    </article>
  );
}
