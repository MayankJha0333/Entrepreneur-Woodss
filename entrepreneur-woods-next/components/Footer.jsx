import Link from "next/link";
import Logo from "./Logo";
import NewsletterForm from "./NewsletterForm";

const CATEGORIES = ["Funding", "Startups", "AI", "Fintech", "E-Commerce", "Technology", "Business", "Ecosystem"];

const SOCIALS = [
  { name: "X / Twitter", href: "https://twitter.com", d: "M4 4L11 13L4 20H6.5L12.2 14.4L16.5 20H20.5L13.2 10.6L19.8 4H17.3L12.1 9.2L8.2 4H4Z" },
  { name: "LinkedIn", href: "https://linkedin.com", d: "M6.5 8.5V18M6.5 5.5V5.6M10.5 18V12.5C10.5 11 11.6 10 13 10C14.4 10 15.5 11 15.5 12.5V18M10.5 10.5V18" },
  { name: "Instagram", href: "https://instagram.com", d: "M8 3H16C18.8 3 21 5.2 21 8V16C21 18.8 18.8 21 16 21H8C5.2 21 3 18.8 3 16V8C3 5.2 5.2 3 8 3ZM12 8.5C13.9 8.5 15.5 10.1 15.5 12C15.5 13.9 13.9 15.5 12 15.5C10.1 15.5 8.5 13.9 8.5 12C8.5 10.1 10.1 8.5 12 8.5ZM17 6.9V7" },
  { name: "YouTube", href: "https://youtube.com", d: "M21 12C21 15 20.7 16.5 20.3 17.2C19.9 17.9 18.9 18.4 12 18.4C5.1 18.4 4.1 17.9 3.7 17.2C3.3 16.5 3 15 3 12C3 9 3.3 7.5 3.7 6.8C4.1 6.1 5.1 5.6 12 5.6C18.9 5.6 19.9 6.1 20.3 6.8C20.7 7.5 21 9 21 12ZM10 9L15 12L10 15V9Z" },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-forest-950 text-paper grain">
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-3">
          <div>
            <Logo dark />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/60">
              Where startup stories take root. Independent coverage of India's founders, funding and
              the forces shaping the ecosystem.
            </p>
            <div className="mt-6 flex gap-3">
              {SOCIALS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.name}
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-paper/70 transition hover:border-leaf-400 hover:text-leaf-400"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                    <path d={s.d} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="kicker text-leaf-400">Explore</p>
            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {CATEGORIES.map((c) => (
                <Link
                  key={c}
                  href={`/category/${encodeURIComponent(c)}`}
                  className="text-sm text-paper/70 transition hover:text-leaf-400"
                >
                  {c}
                </Link>
              ))}
              <Link href="/search" className="text-sm text-paper/70 transition hover:text-leaf-400">
                Search
              </Link>
              <Link href="/admin" className="text-sm text-paper/70 transition hover:text-leaf-400">
                Admin
              </Link>
            </div>
          </div>

          <div>
            <p className="kicker text-leaf-400">The Sunday Dispatch</p>
            <p className="mt-5 text-sm text-paper/60">
              One email a week. The stories that matter, none that don't.
            </p>
            <NewsletterForm compact />
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-paper/40 sm:flex-row">
          <p>© {new Date().getFullYear()} Entrepreneur Woods. All rights reserved.</p>
          <p>
            Built with Next.js · GSAP · MongoDB
          </p>
        </div>
      </div>
    </footer>
  );
}
