import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getAdminStats } from "@/lib/data";
import { formatDate, compactNumber } from "@/lib/format";
import { Reveal, Stagger, CountUp } from "@/components/Anim";
import CategoryBars from "@/components/admin/CategoryBars";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Dashboard · Admin" };

export default async function AdminDashboard() {
  const stats = await getAdminStats();

  const tiles = [
    { label: "Total posts", value: stats.totalPosts, accent: "text-crimson-500" },
    { label: "Total views", value: stats.totalViews, accent: "text-gold-500" },
    { label: "Subscribers", value: stats.subscribers, accent: "text-ember" },
    { label: "Topics", value: stats.byCategory.length, accent: "text-ink-800" },
  ];

  return (
    <div>
      <Reveal y={16}>
        <p className="kicker text-crimson-500">Overview</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">Dashboard</h1>
      </Reveal>

      <Stagger className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border border-ink-950/8 bg-white p-5 shadow-card">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-950/45">{t.label}</p>
            <CountUp to={t.value} className={`mt-2 block font-display text-3xl font-semibold sm:text-4xl ${t.accent}`} />
          </div>
        ))}
      </Stagger>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Reveal className="lg:col-span-3">
          <div className="h-full rounded-2xl border border-ink-950/8 bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-semibold">Posts by topic</h2>
            <p className="mt-1 text-xs text-ink-950/45">Story count per category — hover for views</p>
            <div className="mt-6">
              <CategoryBars data={stats.byCategory} />
            </div>
          </div>
        </Reveal>

        <Reveal className="lg:col-span-2">
          <div className="h-full rounded-2xl border border-ink-950/8 bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-semibold">Most read</h2>
            <p className="mt-1 text-xs text-ink-950/45">Top 5 stories by views</p>
            <div className="mt-5 space-y-4">
              {stats.topPosts.map((p, i) => (
                <Link key={p._id} href={`/post/${p._id}`} className="group flex items-center gap-3" target="_blank">
                  <span className="w-6 shrink-0 font-display text-xl font-semibold text-ink-950/20 group-hover:text-crimson-500">
                    {i + 1}
                  </span>
                  {p.thumbnail && (
                    <span className="relative block h-10 w-14 shrink-0 overflow-hidden rounded-md bg-sand">
                      <Image src={p.thumbnail} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-medium">{p.title}</span>
                    <span className="text-xs tabular-nums text-ink-950/45">{compactNumber(p.views)} views</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-6">
        <div className="overflow-hidden rounded-2xl border border-ink-950/8 bg-white shadow-card">
          <div className="flex items-center justify-between px-6 pt-6">
            <div>
              <h2 className="font-display text-lg font-semibold">Recently published</h2>
            </div>
            <Link href="/admin/posts" className="text-sm font-semibold text-crimson-500 hover:underline">
              Manage all →
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-y border-ink-950/8 text-[11px] uppercase tracking-widest text-ink-950/45">
                  <th className="px-6 py-3 font-semibold">Title</th>
                  <th className="px-4 py-3 font-semibold">Topics</th>
                  <th className="px-4 py-3 font-semibold">Source</th>
                  <th className="px-4 py-3 text-right font-semibold">Views</th>
                  <th className="px-6 py-3 text-right font-semibold">Date</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentPosts.map((p) => (
                  <tr key={p._id} className="border-b border-ink-950/5 last:border-0 hover:bg-sand/40">
                    <td className="max-w-[320px] truncate px-6 py-3.5 font-medium">{p.title}</td>
                    <td className="px-4 py-3.5 text-ink-950/60">{(p.categories || []).slice(0, 2).join(", ")}</td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-ink-950/5 px-2 py-0.5 text-xs font-medium">{p.src}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums">{compactNumber(p.views)}</td>
                    <td className="px-6 py-3.5 text-right text-ink-950/55">{formatDate(p.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
