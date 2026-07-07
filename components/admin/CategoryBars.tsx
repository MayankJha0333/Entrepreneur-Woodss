"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { CategoryCount } from "@/lib/types";

gsap.registerPlugin(useGSAP);

/**
 * Posts-by-category: one measure across categories → single-hue horizontal bars,
 * thin marks with rounded data-ends, direct value labels, per-bar hover tooltip.
 */
export default function CategoryBars({ data = [] }: { data?: CategoryCount[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<string | null>(null);
  const max = Math.max(1, ...data.map((d) => d.count));

  useGSAP(
    () => {
      gsap.from(".cat-bar-fill", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.1,
        stagger: 0.07,
        ease: "power3.out",
        delay: 0.2,
      });
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className="relative space-y-3">
      {data.map((d) => (
        <div
          key={d.name}
          className="group grid grid-cols-[110px_1fr_40px] items-center gap-3"
          onMouseEnter={() => setTip(d.name)}
          onMouseLeave={() => setTip(null)}
        >
          <span className="truncate text-right text-[13px] font-medium text-ink-950/70">{d.name}</span>
          <div className="relative h-5">
            <div className="absolute inset-y-1.5 left-0 w-full rounded-full bg-ink-950/[0.05]" />
            <div
              className="cat-bar-fill absolute inset-y-1.5 left-0 rounded-full bg-crimson-500 transition-colors group-hover:bg-crimson-400"
              style={{ width: `${(d.count / max) * 100}%` }}
            />
            {tip === d.name && (
              <div
                className="pointer-events-none absolute -top-9 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink-950 px-2.5 py-1.5 text-xs font-medium text-paper shadow-card"
                style={{ left: `${(d.count / max) * 100}%` }}
              >
                {d.name}: {d.count} posts · {Intl.NumberFormat("en", { notation: "compact" }).format(d.views || 0)} views
              </div>
            )}
          </div>
          <span className="text-[13px] font-semibold tabular-nums text-ink-950">{d.count}</span>
        </div>
      ))}
      {data.length === 0 && <p className="text-sm text-ink-950/50">No category data yet.</p>}
    </div>
  );
}
