"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Logo from "./Logo";

gsap.registerPlugin(useGSAP);

const NAV_LINKS = [
  { title: "Funding", href: "/category/Funding" },
  { title: "Startups", href: "/category/Startups" },
  { title: "AI", href: "/category/AI" },
  { title: "Fintech", href: "/category/Fintech" },
  { title: "E-Commerce", href: "/category/E-Commerce" },
  { title: "Technology", href: "/category/Technology" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const menuRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close overlays on navigation
  useEffect(() => {
    setSearchOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useGSAP(() => {
    gsap.from(barRef.current, { y: -64, opacity: 0, duration: 0.9, ease: "power3.out" });
  });

  useGSAP(
    () => {
      if (!searchRef.current) return;
      if (searchOpen) {
        gsap.fromTo(
          searchRef.current,
          { yPercent: -100 },
          { yPercent: 0, duration: 0.55, ease: "power4.out" }
        );
        gsap.from(".search-inner > *", { opacity: 0, y: 24, stagger: 0.06, delay: 0.15, duration: 0.5, ease: "power3.out" });
        inputRef.current?.focus();
      }
    },
    { dependencies: [searchOpen] }
  );

  useGSAP(
    () => {
      if (!menuRef.current) return;
      if (menuOpen) {
        gsap.fromTo(menuRef.current, { xPercent: 100 }, { xPercent: 0, duration: 0.5, ease: "power4.out" });
        gsap.from(".menu-link", { opacity: 0, x: 40, stagger: 0.06, delay: 0.15, duration: 0.45, ease: "power3.out" });
      }
    },
    { dependencies: [menuOpen] }
  );

  // Home renders a dark hero under the transparent bar — flip text to light there.
  const overDark = !scrolled && pathname === "/";

  const submitSearch = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
    setSearchOpen(false);
  };

  return (
    <>
      <header
        ref={barRef}
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-paper/90 shadow-card backdrop-blur-md"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo dark={overDark} />
          <nav className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.title}
                href={l.href}
                className={`text-sm font-medium transition-colors hover:text-leaf-400 ${
                  pathname === l.href ? "text-leaf-500" : overDark ? "text-paper/80" : "text-forest-900"
                }`}
              >
                {l.title}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className={`grid h-10 w-10 place-items-center rounded-full transition ${
                overDark ? "text-paper hover:bg-white/10" : "text-forest-900 hover:bg-sand"
              }`}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                <path d="M20 20L16.5 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <Link
              href="/admin"
              className={`hidden rounded-full px-4 py-2 text-sm font-medium transition sm:block ${
                overDark
                  ? "bg-leaf-500 text-forest-950 hover:bg-leaf-400"
                  : "bg-forest-950 text-paper hover:bg-forest-700"
              }`}
            >
              Admin
            </Link>
            <button
              aria-label="Menu"
              onClick={() => setMenuOpen(true)}
              className={`grid h-10 w-10 place-items-center rounded-full transition lg:hidden ${
                overDark ? "text-paper hover:bg-white/10" : "text-forest-900 hover:bg-sand"
              }`}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M4 7H20M4 12H20M4 17H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Search overlay */}
      {searchOpen && (
        <div className="fixed inset-0 z-[60]">
          <button
            aria-label="Close search"
            className="absolute inset-0 bg-forest-950/60 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          />
          <div ref={searchRef} className="relative bg-paper px-4 py-12 shadow-card sm:py-16">
            <div className="search-inner mx-auto max-w-3xl">
              <p className="kicker text-leaf-500">Search the woods</p>
              <form onSubmit={submitSearch} className="mt-4 flex items-center gap-3 border-b-2 border-forest-950 pb-3">
                <input
                  ref={inputRef}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Startups, funding rounds, founders…"
                  className="w-full bg-transparent font-display text-2xl font-medium outline-none placeholder:text-forest-950/30 sm:text-4xl"
                />
                <button type="submit" className="shrink-0 rounded-full bg-forest-950 px-5 py-2.5 text-sm font-medium text-paper transition hover:bg-leaf-500 hover:text-forest-950">
                  Search
                </button>
              </form>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-forest-900/60">Trending:</span>
                {["AI", "Funding", "Fintech", "Quick Commerce"].map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      router.push(`/search?q=${encodeURIComponent(t)}`);
                      setSearchOpen(false);
                    }}
                    className="rounded-full border border-forest-950/15 px-3 py-1 text-xs font-medium transition hover:border-leaf-500 hover:text-leaf-500"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            aria-label="Close menu"
            className="absolute inset-0 bg-forest-950/60 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <div ref={menuRef} className="absolute right-0 top-0 flex h-full w-[82%] max-w-sm flex-col bg-forest-950 p-8 text-paper">
            <div className="flex items-center justify-between">
              <Logo dark />
              <button aria-label="Close" onClick={() => setMenuOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <nav className="mt-12 flex flex-col gap-1">
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.title}
                  href={l.href}
                  className="menu-link rounded-lg px-3 py-3 font-display text-2xl font-medium transition hover:bg-white/5 hover:text-leaf-400"
                >
                  {l.title}
                </Link>
              ))}
            </nav>
            <Link
              href="/admin"
              className="menu-link mt-auto rounded-full bg-leaf-500 px-5 py-3 text-center font-medium text-forest-950"
            >
              Admin Panel
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
