import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grain relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-forest-950 px-6 text-center text-paper">
      <div
        className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(circle, #2fa36b 0%, transparent 65%)" }}
      />
      <p className="kicker relative text-leaf-400">Error 404</p>
      <h1 className="relative mt-4 font-display text-6xl font-semibold sm:text-8xl">Lost in the woods.</h1>
      <p className="relative mt-5 max-w-md text-paper/60">
        The page you're looking for has wandered off the trail. Let's get you back to familiar ground.
      </p>
      <Link
        href="/"
        className="relative mt-9 rounded-full bg-leaf-500 px-7 py-3.5 font-semibold text-forest-950 transition hover:bg-leaf-400"
      >
        ← Back to home
      </Link>
    </div>
  );
}
