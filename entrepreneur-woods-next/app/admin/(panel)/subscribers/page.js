import { getSubscribers } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { Reveal, Stagger } from "@/components/Anim";

export const dynamic = "force-dynamic";

export const metadata = { title: "Subscribers · Admin" };

export default async function SubscribersPage() {
  const subscribers = await getSubscribers();

  return (
    <div>
      <Reveal y={16}>
        <p className="kicker text-leaf-500">Audience</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
          Subscribers <span className="text-forest-950/30">({subscribers.length})</span>
        </h1>
        <p className="mt-3 text-sm text-forest-950/60">
          Readers signed up for The Sunday Dispatch newsletter.
        </p>
      </Reveal>

      {subscribers.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-forest-950/15 py-20 text-center">
          <p className="font-display text-xl font-semibold text-forest-950/50">No subscribers yet.</p>
          <p className="mt-2 text-sm text-forest-950/45">
            The newsletter form lives on the home page and in the footer.
          </p>
        </div>
      ) : (
        <Stagger className="mt-8 space-y-2.5" stagger={0.04} y={14}>
          {subscribers.map((s, i) => (
            <div
              key={s._id}
              className="flex items-center gap-4 rounded-2xl border border-forest-950/8 bg-white px-5 py-3.5 shadow-card"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-leaf-500/15 font-display text-sm font-semibold text-forest-700">
                {s.email[0].toUpperCase()}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{s.email}</span>
              <span className="shrink-0 text-xs text-forest-950/45">Joined {formatDate(s.createdAt)}</span>
            </div>
          ))}
        </Stagger>
      )}
    </div>
  );
}
