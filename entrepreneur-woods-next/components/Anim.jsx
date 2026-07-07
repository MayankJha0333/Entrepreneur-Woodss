"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Fade-and-rise on scroll. */
export function Reveal({ children, className = "", y = 40, delay = 0, duration = 1 }) {
  const ref = useRef(null);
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

/** Staggered reveal of direct children. */
export function Stagger({ children, className = "", stagger = 0.09, y = 36 }) {
  const ref = useRef(null);
  useGSAP(
    () => {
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

/** Word-by-word clip reveal for headlines. */
export function TextReveal({ text, className = "", delay = 0, as: Tag = "span" }) {
  const ref = useRef(null);
  useGSAP(
    () => {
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
    { scope: ref }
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

/** Animated number counter. */
export function CountUp({ to, className = "", suffix = "", duration = 2 }) {
  const ref = useRef(null);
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

/** Subtle parallax drift on scroll (wrap around an image container). */
export function Parallax({ children, className = "", speed = 12 }) {
  const ref = useRef(null);
  useGSAP(
    () => {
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

/** Magnetic hover for buttons/links. */
export function Magnetic({ children, className = "", strength = 0.35 }) {
  const ref = useRef(null);
  useGSAP(
    () => {
      const el = ref.current;
      const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "elastic.out(1,0.4)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "elastic.out(1,0.4)" });
      const move = (e) => {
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
