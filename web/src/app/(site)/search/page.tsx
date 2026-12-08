import type { Metadata } from "next";
import { SearchX } from "lucide-react";
import Link from "next/link";
import { getSession } from "@/lib/supabase/server";
import { findListings } from "@/lib/listings";
import { AREA_CENTRE, type CardListing } from "@/lib/data";
import { ListingCard } from "@/components/ListingCard";
import { Filters } from "./Filters";
import { HeroSearch } from "@/components/HeroSearch";
import { ResultsLayout } from "./ResultsLayout";
import { getT } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Find warehouse space" };

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const base = Object.fromEntries(Object.entries(sp).filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const [{ supabase, user }, { t }] = await Promise.all([getSession(), getT()]);
  const [data, favs] = await Promise.all([
    findListings(base),
    user ? supabase.from("favorites").select("listing_id").eq("user_id", user.id) : Promise.resolve({ data: [] }),
  ]);
  const listings = (data ?? []) as CardListing[];
  const saved = new Set((favs.data ?? []).map((f: { listing_id: string }) => f.listing_id));

  // one pin per area with its lowest rent; tapping it lists them
  const perArea = new Map<string, number>();
  for (const l of listings) if (l.micro_market && AREA_CENTRE[l.micro_market]) perArea.set(l.micro_market, Math.min(perArea.get(l.micro_market) ?? Infinity, l.rent_psf ?? Infinity));
  const pins = [...perArea].map(([market, rent]) => ({
    id: market, lat: AREA_CENTRE[market][0], lng: AREA_CENTRE[market][1], label: Number.isFinite(rent) ? `₹${rent}+` : market, title: market,
    href: `/search?${new URLSearchParams({ ...base, market })}`,
  }));

  return (
    <main className="mx-auto max-w-[1600px] px-4 pb-28 pt-6 sm:px-6">
      <h1 className="sr-only">{t("sp.h1")}</h1>
      <div className="mb-5">
        <HeroSearch key={JSON.stringify(base)} count={listings.length} base={base} />
      </div>
      <Filters count={listings.length} />
      <ResultsLayout pins={pins}>
        {listings.length ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-x-6 gap-y-9">
            {listings.map((l, i) => <ListingCard key={l.id} l={l} saved={saved.has(l.id)} priority={i < 2} />)}
          </div>
        ) : (
          <div className="card grid place-items-center px-6 py-16 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-ice/60 text-brand"><SearchX className="size-6" /></span>
            <h2 className="mt-4 text-lg font-extrabold">{t("sp.emptyT")}</h2>
            <p className="mt-1 max-w-sm text-sm text-muted">{t("sp.emptyD")}</p>
            <div className="mt-5 flex gap-2">
              <Link href="/search" className="btn btn-ghost">{t("sp.clear")}</Link>
              <Link href="/search?flex=1" className="btn btn-primary">{t("sp.tryFlex")}</Link>
            </div>
          </div>
        )}
      </ResultsLayout>
    </main>
  );
}
