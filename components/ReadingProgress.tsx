"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Thin progress bar tied to reading position of #article-content. */
export default function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.fromTo(
      ref.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: "#article-content",
          start: "top 20%",
          end: "bottom 60%",
          scrub: 0.3,
        },
      }
    );
  });
  return (
    <div className="fixed inset-x-0 top-16 z-40 h-[3px] bg-ink-950/5">
      <div ref={ref} className="h-full w-full origin-left bg-crimson-500" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
