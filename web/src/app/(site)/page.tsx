import Link from "next/link";
import { Map as MapIcon } from "lucide-react";
import { getSession } from "@/lib/supabase/server";
import { findListings } from "@/lib/listings";
import { type CardListing } from "@/lib/data";
import { HeroSearch } from "@/components/HeroSearch";
import { CategoryBar } from "@/components/CategoryBar";
import { ListingCard } from "@/components/ListingCard";
import { Footer } from "@/components/Footer";
import { getT } from "@/lib/i18n/server";

/** Home: straight to the spaces. Search, storage types, listings. The previous landing page is in docs/old-front-page. */
export default async function Home({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const filters: Record<string, string> = {};
  if (typeof sp.type === "string" && sp.type) filters.type = sp.type;
  if (sp.flex === "1") filters.flex = "1";

  const [{ supabase, user }, { t }, data] = await Promise.all([getSession(), getT(), findListings(filters)]);
  const favs = user ? (await supabase.from("favorites").select("listing_id").eq("user_id", user.id)).data : null;
  const saved = new Set((favs ?? []).map((f: { listing_id: string }) => f.listing_id));
  const listings = (data ?? []) as CardListing[];

  return (
    <>
      <main>
        <h1 className="sr-only">{t("home.available")} {t("home.rightNow")}</h1>
        <div className="sunrise px-4 pt-5 sm:px-6 sm:pt-9">
          <div className="sunrise-art" aria-hidden />
          <HeroSearch key={JSON.stringify(filters)} count={listings.length} base={filters} />
        </div>
        <CategoryBar type={filters.type} flex={!!filters.flex} />

        <section className="mx-auto max-w-[1760px] px-4 pb-10 pt-6 sm:px-6 lg:px-10">
          {listings.length ? (
            <div className={listings.length === 1 ? "mx-auto max-w-sm" : listings.length === 2 ? "mx-auto grid max-w-3xl gap-x-6 gap-y-9 sm:grid-cols-2" : listings.length === 3 ? "mx-auto grid max-w-6xl gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3" : "grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"}>
              {listings.map((l, i) => (
                <div key={l.id} className="rise" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}><ListingCard l={l} saved={saved.has(l.id)} priority={i < 4} /></div>
              ))}
            </div>
          ) : (
            <div className="grid place-items-center py-20 text-center">
              <h2 className="text-xl">{t("sp.emptyT")}</h2>
              <p className="mt-2 max-w-sm text-muted">{t("sp.emptyD")}</p>
              <Link href="/" className="btn btn-dark mt-6">{t("sp.clear")}</Link>
            </div>
          )}
        </section>

        {listings.length > 0 && (
          <div className="pointer-events-none sticky bottom-24 z-20 flex justify-center lg:bottom-8">
            <Link href={`/search?${new URLSearchParams(filters)}`} className="btn btn-dark pointer-events-auto !rounded-full shadow-[var(--shadow-lift)]">{t("map.show")} <MapIcon className="size-4" /></Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
