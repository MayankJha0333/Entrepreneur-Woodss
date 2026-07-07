"use client";

import { useState } from "react";

type Network = "x" | "linkedin" | "whatsapp";

export default function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const share = (network: Network) => {
    const u = encodeURIComponent(window.location.href);
    const t = encodeURIComponent(title);
    const links: Record<Network, string> = {
      x: `https://twitter.com/intent/tweet?url=${u}&text=${t}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      whatsapp: `https://wa.me/?text=${t}%20${u}`,
    };
    window.open(links[network], "_blank", "noopener,width=600,height=500");
  };

  const copy = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const cls =
    "grid h-10 w-10 place-items-center rounded-full border border-ink-950/15 text-ink-900 transition hover:border-crimson-500 hover:bg-crimson-500/10 hover:text-crimson-700";

  return (
    <div className="flex items-center gap-2.5">
      <span className="mr-1 text-xs font-semibold uppercase tracking-widest text-ink-950/45">Share</span>
      <button onClick={() => share("x")} aria-label="Share on X" className={cls}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 4L11 13L4 20H6.5L12.2 14.4L16.5 20H20.5L13.2 10.6L19.8 4H17.3L12.1 9.2L8.2 4H4Z" />
        </svg>
      </button>
      <button onClick={() => share("linkedin")} aria-label="Share on LinkedIn" className={cls}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
          <path d="M6.5 8.5V18M6.5 5.5V5.6M10.5 18V12.5C10.5 11 11.6 10 13 10C14.4 10 15.5 11 15.5 12.5V18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <button onClick={() => share("whatsapp")} aria-label="Share on WhatsApp" className={cls}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
          <path d="M12 3C7 3 3 7 3 12C3 13.8 3.5 15.5 4.4 16.9L3 21L7.3 19.7C8.7 20.5 10.3 21 12 21C17 21 21 17 21 12C21 7 17 3 12 3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M9 9.5C9 9.5 9.5 8.5 10 9.5C10.5 10.5 11 11 12 12C13 13 14.5 13.8 14.5 13.8C14.5 13.8 13.8 15 13 14.8C10 14 9 11 9 9.5Z" fill="currentColor" />
        </svg>
      </button>
      <button onClick={copy} aria-label="Copy link" className={cls}>
        {copied ? (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path d="M10 14L14 10M8 12L6.5 13.5C5 15 5 17.5 6.5 19C8 20.5 10.5 20.5 12 19L13.5 17.5M16 12L17.5 10.5C19 9 19 6.5 17.5 5C16 3.5 13.5 3.5 12 5L10.5 6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        )}
      </button>
      {copied && <span className="text-xs font-medium text-crimson-500">Copied!</span>}
    </div>
  );
}
