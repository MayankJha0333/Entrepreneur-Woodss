"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { PostDoc } from "@/lib/types";

gsap.registerPlugin(useGSAP);

export default function Ticker({ items = [] }: { items?: PostDoc[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track) return;
      const width = track.scrollWidth / 2;
      const tween = gsap.to(track, {
        x: -width,
        duration: Math.max(20, items.length * 5),
        ease: "none",
        repeat: -1,
      });
      track.addEventListener("mouseenter", () => tween.timeScale(0.15));
      track.addEventListener("mouseleave", () => tween.timeScale(1));
    },
    { scope: trackRef, dependencies: [items.length] }
  );

  if (!items.length) return null;
  const doubled = [...items, ...items];

  return (
    <div className="flex items-stretch overflow-hidden border-y border-ink-950/10 bg-ink-950 text-paper">
      <div className="z-10 flex shrink-0 items-center gap-2 bg-crimson-500 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-white">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
        </span>
        Trending
      </div>
      <div className="relative flex items-center overflow-hidden">
        <div ref={trackRef} className="flex whitespace-nowrap will-change-transform">
          {doubled.map((item, i) => (
            <Link
              key={i}
              href={`/post/${item._id}`}
              className="flex items-center gap-3 px-5 py-2.5 text-sm text-paper/85 transition-colors hover:text-gold-400"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
              {item.title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
