"use client";

import { useRef, type ReactNode, type ElementType } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface RevealProps {
  children: ReactNode;
  className?: string;
  y?: number;
  delay?: number;
  duration?: number;
}

/** Fade-and-rise on scroll. */
export function Reveal({ children, className = "", y = 40, delay = 0, duration = 1 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.from(ref.current, {
        opacity: 0,
        y,
        duration,
        delay,
        ease: "power3.out",
        scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
      });
    },
    { scope: ref }
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface StaggerProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  y?: number;
}

/** Staggered reveal of direct children. */
export function Stagger({ children, className = "", stagger = 0.09, y = 36 }: StaggerProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!ref.current) return;
      gsap.from(ref.current.children, {
        opacity: 0,
        y,
        duration: 0.9,
        stagger,
        ease: "power3.out",
        scrollTrigger: { trigger: ref.current, start: "top 86%", once: true },
      });
    },
    { scope: ref }
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

interface TextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  as?: ElementType;
}

/** Word-by-word clip reveal for headlines. */
export function TextReveal({ text, className = "", delay = 0, as = "span" }: TextRevealProps) {
  const Tag = as as ElementType;
  const ref = useRef<HTMLElement | null>(null);
  useGSAP(
    () => {
      if (!ref.current) return;
      const words = ref.current.querySelectorAll(".tr-word > span");
      gsap.from(words, {
        yPercent: 110,
        duration: 1.1,
        delay,
        stagger: 0.045,
        ease: "power4.out",
        scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
      });
    },
    { scope: ref as React.RefObject<HTMLElement> }
  );
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="tr-word inline-block overflow-hidden pb-[0.08em] -mb-[0.08em]" aria-hidden="true">
          <span className="inline-block will-change-transform">{w}&nbsp;</span>
        </span>
      ))}
    </Tag>
  );
}

interface CountUpProps {
  to: number;
  className?: string;
  suffix?: string;
  duration?: number;
}

/** Animated number counter. */
export function CountUp({ to, className = "", suffix = "", duration = 2 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(
    () => {
      const obj = { v: 0 };
      gsap.to(obj, {
        v: to,
        duration,
        ease: "power2.out",
        scrollTrigger: { trigger: ref.current, start: "top 92%", once: true },
        onUpdate: () => {
          if (ref.current)
            ref.current.textContent =
              Intl.NumberFormat("en", { notation: to >= 10000 ? "compact" : "standard" }).format(
                Math.round(obj.v)
              ) + suffix;
        },
      });
    },
    { scope: ref }
  );
  return (
    <span ref={ref} className={className}>
      0{suffix}
    </span>
  );
}

interface ParallaxProps {
  children: ReactNode;
  className?: string;
  speed?: number;
}

/** Subtle parallax drift on scroll (wrap around an image container). */
export function Parallax({ children, className = "", speed = 12 }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!ref.current?.firstElementChild) return;
      gsap.fromTo(
        ref.current.firstElementChild,
        { yPercent: -speed / 2 },
        {
          yPercent: speed / 2,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 0.6 },
        }
      );
    },
    { scope: ref }
  );
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      {children}
    </div>
  );
}

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

/** Magnetic hover for buttons/links. */
export function Magnetic({ children, className = "", strength = 0.35 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "elastic.out(1,0.4)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "elastic.out(1,0.4)" });
      const move = (e: MouseEvent) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * strength);
        yTo((e.clientY - r.top - r.height / 2) * strength);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
      };
      el.addEventListener("mousemove", move);
      el.addEventListener("mouseleave", leave);
      return () => {
        el.removeEventListener("mousemove", move);
        el.removeEventListener("mouseleave", leave);
      };
    },
    { scope: ref }
  );
  return (
    <div ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </div>
  );
}
