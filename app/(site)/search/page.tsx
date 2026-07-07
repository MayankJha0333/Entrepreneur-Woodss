import { Suspense } from "react";
import type { Metadata } from "next";
import { getAllCategories } from "@/lib/data";
import { Reveal, TextReveal } from "@/components/Anim";
import SearchClient from "./SearchClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search",
  description: "Search every story on Entrepreneurs Woods.",
};

export default async function SearchPage() {
  const categories = await getAllCategories();
  return (
    <div className="pt-16">
      <section className="border-b border-ink-950/10 bg-sand/50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Reveal y={14}>
            <p className="kicker flex items-center gap-2 text-crimson-500">
              <span className="inline-block h-px w-8 bg-crimson-500" />
              Find a story
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            text="Search the woods."
            className="mt-3 block font-display text-4xl font-semibold tracking-tight sm:text-5xl"
          />
        </div>
      </section>
      <Suspense>
        <SearchClient initialCategories={categories} />
      </Suspense>
    </div>
  );
}
