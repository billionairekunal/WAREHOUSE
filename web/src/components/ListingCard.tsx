import Image from "next/image";
import Link from "next/link";
import { type CardListing, img } from "@/lib/data";
import { FavoriteButton } from "./FavoriteButton";
import { getT } from "@/lib/i18n/server";

const area = (n: number) => (n >= 1000 ? `${Number((n / 1000).toFixed(1))}K` : String(n));

/** Listing card: big photo, then place, name, key specs and price. The whole card is one link. */
export async function ListingCard({ l, saved = false, priority = false }: { l: CardListing; saved?: boolean; priority?: boolean }) {
  const { t } = await getT();
  const specs = [
    l.area_available != null && `${area(l.area_available)} ${t("c.sqft").toLowerCase()}`,
    l.clear_height_m != null && `${l.clear_height_m} m`,
    l.docks != null && `${l.docks} ${t("c.docks").toLowerCase()}`,
  ].filter(Boolean).join(" · ");
  const badge = l.verified ? t("c.verified") : t("c.review");

  return (
    <Link href={`/warehouse/${l.id}`} className="group block rounded-2xl outline-offset-4">
      <div className="relative aspect-[20/19] overflow-hidden rounded-2xl bg-surface">
        <Image src={img(l.photos[0], 700)} alt={l.name} fill priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-[1.03]" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-ink shadow-sm">{l.flex_enabled ? `${badge} · ${t("c.flex")}` : badge}</span>
          <FavoriteButton id={l.id} initial={saved} />
        </div>
      </div>
      <div className="pt-3 text-[15px] leading-snug">
        <h3 className="truncate text-[15px] font-semibold tracking-normal" title={l.name}>{l.name}</h3>
        <p className="mt-0.5 truncate text-muted">{[l.micro_market, l.city].filter(Boolean).join(", ")}</p>
        <p className="truncate text-muted">{specs}</p>
        <p className="mt-1.5"><span className="font-semibold">₹{l.rent_psf ?? "—"}</span> <span className="text-muted">{t("c.perMo")}</span></p>
      </div>
    </Link>
  );
}
