"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { RSS_FEEDS } from "@/lib/feeds";
import type { ImportResult } from "@/lib/types";

gsap.registerPlugin(useGSAP);

const REGIONS = ["India", "Global"] as const;

export default function RssImportPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string[]>(
    RSS_FEEDS.filter((f) => f.preselected).map((f) => f.url)
  );
  const [custom, setCustom] = useState("");
  const [customName, setCustomName] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState("");

  useGSAP(
    () => {
      gsap.fromTo(
        ".rss-block",
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, stagger: 0.05, duration: 0.6, ease: "power3.out", overwrite: true, clearProps: "opacity,transform" }
      );
    },
    { scope: rootRef }
  );

  useGSAP(
    () => {
      if (result) {
        gsap.fromTo(
          ".rss-result",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, stagger: 0.08, duration: 0.5, ease: "power3.out", overwrite: true, clearProps: "opacity,transform" }
        );
      }
    },
    { dependencies: [result] }
  );

  const toggle = (url: string) =>
    setSelected((prev) => (prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url]));

  const selectAll = (region: string) => {
    const urls = RSS_FEEDS.filter((f) => f.region === region).map((f) => f.url);
    const allOn = urls.every((u) => selected.includes(u));
    setSelected((prev) => (allOn ? prev.filter((u) => !urls.includes(u)) : [...new Set([...prev, ...urls])]));
  };

  const sourceCount = selected.length + (custom.trim() ? 1 : 0);

  const runImport = async () => {
    setRunning(true);
    setResult(null);
    setError("");
    const feeds = [
      ...RSS_FEEDS.filter((f) => selected.includes(f.url)).map(({ url, src }) => ({ url, src })),
      ...(custom.trim() ? [{ url: custom.trim(), src: customName.trim() || "Custom Feed" }] : []),
    ];
    try {
      const res = await fetch("/api/rss", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feeds }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed.");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import failed.");
    } finally {
      setRunning(false);
    }
  };

  return (
    <div ref={rootRef}>
      <p className="kicker text-crimson-500">Syndication</p>
      <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">RSS Import</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-950/60">
        Pull fresh stories from startup and entrepreneurship publications. Duplicates are skipped
        automatically, link tags are stripped, and each article's image becomes its cover.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="order-2 space-y-6 lg:order-0">
          {REGIONS.map((region) => (
            <div key={region} className="rss-block">
              <div className="mb-3 flex items-center justify-between">
                <p className="kicker section-rule grow text-ink-950/50">{region}</p>
                <button
                  onClick={() => selectAll(region)}
                  className="ml-3 shrink-0 text-xs font-semibold text-crimson-500 hover:underline"
                >
                  Toggle all
                </button>
              </div>
              <div className="space-y-2.5">
                {RSS_FEEDS.filter((f) => f.region === region).map((feed) => {
                  const on = selected.includes(feed.url);
                  return (
                    <button
                      key={feed.url}
                      onClick={() => toggle(feed.url)}
                      className={`w-full rounded-2xl border p-4 text-left shadow-card transition ${
                        on
                          ? "border-crimson-500 bg-crimson-500/6 ring-1 ring-crimson-500"
                          : "border-ink-950/10 bg-white hover:border-ink-950/25"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-base font-semibold">{feed.src}</span>
                        <span
                          className={`grid h-5.5 w-5.5 shrink-0 place-items-center rounded-full border-2 transition ${
                            on ? "border-crimson-500 bg-crimson-500 text-white" : "border-ink-950/20"
                          }`}
                        >
                          {on && (
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                              <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                            </svg>
                          )}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-ink-950/55">{feed.desc}</p>
                      <p className="mt-1.5 truncate font-mono text-[11px] text-ink-950/35">{feed.url}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="rss-block rounded-2xl border border-dashed border-ink-950/20 bg-white/60 p-5">
            <p className="text-sm font-semibold">Add a custom feed</p>
            <input
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              placeholder="https://example.com/feed"
              className="mt-3 w-full rounded-xl border border-ink-950/12 px-3.5 py-2.5 text-sm outline-none transition focus:border-crimson-500"
            />
            <input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Source label (e.g. Mint Startups)"
              className="mt-2 w-full rounded-xl border border-ink-950/12 px-3.5 py-2.5 text-sm outline-none transition focus:border-crimson-500"
            />
          </div>
        </div>

        <div className="order-1 lg:order-0 lg:sticky lg:top-8 lg:self-start">
          <button
            onClick={runImport}
            disabled={running || sourceCount === 0}
            className="rss-block flex w-full items-center justify-center gap-3 rounded-2xl bg-ink-950 py-4 font-semibold text-paper transition hover:bg-crimson-700 disabled:opacity-50"
          >
            {running ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper" />
                Fetching {sourceCount} {sourceCount === 1 ? "feed" : "feeds"}…
              </>
            ) : (
              <>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                  <path d="M5 19C5.55 19 6 18.55 6 18C6 17.45 5.55 17 5 17C4.45 17 4 17.45 4 18C4 18.55 4.45 19 5 19ZM4 11C7.9 11 11 14.1 11 18H13C13 13 9 9 4 9V11ZM4 5C11.2 5 17 10.8 17 18H19C19 9.7 12.3 3 4 3V5Z" fill="currentColor" />
                </svg>
                Import from {sourceCount} {sourceCount === 1 ? "source" : "sources"}
              </>
            )}
          </button>
          {error && <p className="mt-3 text-sm font-medium text-ember">{error}</p>}

          <div className="mt-4">
            {result ? (
              <div className="space-y-4">
                <div className="rss-result rounded-2xl bg-ink-950 p-6 text-paper">
                  <p className="kicker text-gold-400">Import complete</p>
                  <p className="mt-2 font-display text-4xl font-semibold">
                    {result.imported} <span className="text-xl text-paper/60">new stories</span>
                  </p>
                  <p className="mt-1.5 text-sm text-paper/60">{result.message}</p>
                </div>
                {(result.results || []).map((r, i) => (
                  <div key={i} className="rss-result rounded-2xl border border-ink-950/10 bg-white p-5 shadow-card">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{r.src || r.feed}</span>
                      {r.error ? (
                        <span className="rounded-full bg-ember/10 px-2.5 py-1 text-xs font-semibold text-ember">Failed</span>
                      ) : (
                        <span className="rounded-full bg-crimson-500/10 px-2.5 py-1 text-xs font-semibold text-crimson-700">
                          +{r.added} added
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-ink-950/50">
                      {r.error ? r.error : `${r.found} items found in feed · duplicates & image-less posts skipped`}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rss-block grid min-h-56 place-items-center rounded-2xl border border-dashed border-ink-950/15 bg-white/40 p-8 text-center">
                <div>
                  <p className="font-display text-xl font-semibold text-ink-950/45">
                    {running ? "Talking to the feeds…" : "Results will appear here"}
                  </p>
                  <p className="mt-2 text-sm text-ink-950/40">
                    {running ? "This can take up to a minute for large feeds." : "Select sources and run the import."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
