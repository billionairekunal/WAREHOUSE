"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Map as MapIcon } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { CategoryBar } from "./CategoryBar";
import { HeroSearch } from "./HeroSearch";

type Card = { id: string; types: string[]; flex: boolean; node: React.ReactNode };

/** Reads ?type= and ?flex= in the browser. On its own so the rest of the page stays in the saved copy. */
function ReadFilters({ onChange }: { onChange: (f: { type: string; flex: boolean }) => void }) {
  const sp = useSearchParams();
  const type = sp.get("type") ?? "", flex = sp.get("flex") === "1";
  useEffect(() => onChange({ type, flex }), [type, flex, onChange]);
  return null;
}

/** Home page: search, storage types and listings. Filtering happens in the browser, so it is instant and costs no server time. */
export function HomeView({ cards }: { cards: Card[] }) {
  const { t } = useT();
  const [{ type, flex }, setFilter] = useState({ type: "", flex: false });
  const filters: Record<string, string> = { ...(type && { type }), ...(flex && { flex: "1" }) };
  const shown = cards.filter((c) => (!type || c.types.includes(type)) && (!flex || c.flex));
  return (
    <main>
      <Suspense fallback={null}><ReadFilters onChange={setFilter} /></Suspense>
      <h1 className="sr-only">{t("home.available")} {t("home.rightNow")}</h1>
      <div className="sunrise px-4 pt-5 sm:px-6 sm:pt-9">
        <div className="sunrise-art" aria-hidden />
        <HeroSearch key={JSON.stringify(filters)} count={shown.length} base={filters} />
      </div>
      <CategoryBar type={type} flex={flex} />

      <section className="mx-auto max-w-[1760px] px-4 pb-10 pt-6 sm:px-6 lg:px-10">
        {shown.length ? (
          <div className={shown.length === 1 ? "mx-auto max-w-sm" : shown.length === 2 ? "mx-auto grid max-w-3xl gap-x-6 gap-y-9 sm:grid-cols-2" : shown.length === 3 ? "mx-auto grid max-w-6xl gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3" : "grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"}>
            {shown.map((c, i) => <div key={c.id} className="rise" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>{c.node}</div>)}
          </div>
        ) : (
          <div className="grid place-items-center py-20 text-center">
            <h2 className="text-xl">{t("sp.emptyT")}</h2>
            <p className="mt-2 max-w-sm text-muted">{t("sp.emptyD")}</p>
            <Link href="/" className="btn btn-dark mt-6">{t("sp.clear")}</Link>
          </div>
        )}
      </section>

      {shown.length > 0 && (
        <div className="pointer-events-none sticky bottom-24 z-20 flex justify-center lg:bottom-8">
          <Link prefetch={false} href={`/search?${new URLSearchParams(filters)}`} className="btn btn-dark pointer-events-auto !rounded-full shadow-[var(--shadow-lift)]">{t("map.show")} <MapIcon className="size-4" /></Link>
        </div>
      )}
    </main>
  );
}
