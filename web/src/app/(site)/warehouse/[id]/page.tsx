import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft, BadgeCheck, Building2, CalendarDays, Car, CheckCircle2, Container, Flame, Gauge, Layers, LockKeyhole,
  MapPin, MoveVertical, Plane, Play, Plug, Route, ShieldAlert, ShieldCheck, Square, TrainFront, Truck, Warehouse, Zap,
} from "lucide-react";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { getSession, profileDone, publicClient } from "@/lib/supabase/server";
import { AREA_CENTRE, CARD_FIELDS, DETAIL_FIELDS, type CardListing, type Listing, isSaleEntry, salePrice, sqft } from "@/lib/data";
import { Gallery } from "./Gallery";
import { RequestPanel } from "./RequestPanel";
import { MiniMap } from "./MiniMap";
import { VideoPlayer } from "./VideoPlayer";
import { isVideoEntry, parseVideo, videoLink } from "@/lib/video";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ListingCard } from "@/components/ListingCard";
import { Footer } from "@/components/Footer";
import { getT } from "@/lib/i18n/server";
import { DATE_LOCALE, TYPE_KEY } from "@/lib/i18n";

/** A live listing and its similar spaces: public, cached for a minute, refreshed when listings change. */
const liveListing = unstable_cache(async (id: string) => {
  const db = publicClient();
  const { data: l } = await db.from("listings").select(DETAIL_FIELDS).eq("id", id).eq("status", "live").maybeSingle<Listing>();
  if (!l) return null;
  const { data: similar } = await db.from("listings").select(CARD_FIELDS).eq("status", "live").neq("id", id).overlaps("storage_types", l.storage_types).limit(3);
  return { l, similar: (similar ?? []) as CardListing[] };
}, ["listing-area-only"], { revalidate: 60, tags: ["listings"] });

// shared by generateMetadata and the page, so it runs once per request
const load = cache(async (id: string) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [{ supabase, user, profile }, live] = await Promise.all([getSession(), liveListing(id)]);
  if (live) return { supabase, user, profile, ...live };
  // not live (draft, in review): only its owner or an admin can read it
  const { data } = await supabase.from("listings").select(DETAIL_FIELDS).eq("id", id).maybeSingle<Listing>();
  return { supabase, user, profile, l: data, similar: [] as CardListing[] };
});

export async function generateMetadata({ params }: PageProps<"/warehouse/[id]">): Promise<Metadata> {
  const r = await load((await params).id);
  return r?.l ? { title: `${r.l.name}, ${r.l.micro_market ?? r.l.city}`, description: r.l.description ?? undefined } : {};
}

export default async function WarehousePage({ params }: PageProps<"/warehouse/[id]">) {
  const r = await load((await params).id);
  if (!r?.l) notFound();
  const { l, supabase, user, profile, similar } = r;
  const { t, lang } = await getT();
  const date = (d: string | null | undefined) =>
    d ? new Date(d).toLocaleDateString(DATE_LOCALE[lang], { day: "2-digit", month: "short", year: "numeric" }) : "—";
  const typeLabel = (x: string) => (lang !== "en" && TYPE_KEY[x] ? t(TYPE_KEY[x]) : x);

  const fav = user ? await supabase.from("favorites").select("listing_id").eq("user_id", user.id).eq("listing_id", l.id).maybeSingle() : { data: null };

  const area = [l.micro_market, l.city].filter(Boolean).join(", ");
  const centre = AREA_CENTRE[l.micro_market ?? ""];

  const sale = salePrice(l.amenities);
  const video = parseVideo(videoLink(l.amenities));

  const specs = [
    { icon: Square, k: sale ? t("d.shedArea") : t("d.available"), v: sqft(l.area_available), c: "bg-surface text-ink" },
    { icon: MoveVertical, k: t("d.clearHeight"), v: l.clear_height_m ? `${l.clear_height_m} m` : "—", c: "bg-surface text-ink" },
    { icon: Truck, k: t("d.docks"), v: l.docks != null ? `${l.docks}${l.dock_levelers ? ` ${t("d.levelers")}` : ""}` : "—", c: "bg-surface text-ink" },
    { icon: Gauge, k: t("d.floorLoad"), v: l.floor_load_mt ? `${l.floor_load_mt} MT/sqm` : "—", c: "bg-surface text-ink" },
    { icon: Plug, k: t("d.power"), v: l.power_kva ? `${l.power_kva} KVA` : "—", c: "bg-surface text-ink" },
    { icon: Layers, k: t("d.flooring"), v: l.flooring ?? "—", c: "bg-surface text-ink" },
    // an amenity written "Label: value" is shown as a spec tile
    ...l.amenities.filter((a) => a.includes(": ") && !isVideoEntry(a) && !isSaleEntry(a)).map((a) => { const [k, ...v] = a.split(": "); return { icon: CheckCircle2, k, v: v.join(": "), c: "bg-surface text-ink" }; }),
  ].filter((s) => s.v !== "—"); // details we don't have yet are left out
  const amenities = l.amenities.filter((a) => !a.includes(": "));
  const nearby = ([[Route, t("d.highway"), l.dist_highway_km], [Plane, t("d.airport"), l.dist_airport_km], [TrainFront, t("d.railway"), l.dist_railway_km], [Car, t("d.road"), l.road_width_ft, "ft"]] as const)
    .filter(([, , v]) => v != null);

  const details = [
    [t("d.kBuilding"), l.building_type], [t("d.kGrade"), l.grade], [t("d.kTotal"), sqft(l.area_total)],
    [t("d.kMin"), sqft(l.area_min)], [t("d.kEave"), l.eave_height_m ? `${l.eave_height_m} m` : null],
    [t("d.kTrucks"), l.truck_parking], [t("d.kOffice"), l.office_sqft ? sqft(l.office_sqft) : null],
    [t("d.kBackup"), l.power_backup], [t("d.kFire"), l.fire_safety],
    [t("d.kDeposit"), l.deposit_months ? t("d.months", { n: l.deposit_months }) : null],
    [t("d.kLockin"), l.lock_in_months ? t("d.months", { n: l.lock_in_months }) : null],
    [t("d.kEscalation"), l.escalation_pct ? t("d.yearly", { n: l.escalation_pct }) : null],
    [t("d.kAvailFrom"), date(l.available_from)],
  ].filter(([, v]) => v != null && v !== "—") as [string, string | number][];

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 pb-32 pt-5 sm:px-6 lg:pb-10">
        <Link href="/" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft className="size-4" /> {t("d.back")}</Link>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl">{l.name}</h1>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="flex items-center gap-1.5"><MapPin className="size-4 shrink-0" /> {area}</span>
              {video && <a href="#video" className="flex items-center gap-1.5 font-semibold text-brand hover:underline"><Play className="size-4 fill-current" /> {t("d.playVideo")}</a>}
            </p>
          </div>
          <FavoriteButton id={l.id} initial={!!fav.data} className="shrink-0 border border-line" />
        </div>
        <Gallery photos={l.photos} name={l.name} />

        <div className="mt-8 grid gap-8 lg:gap-14 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="min-w-0">
            {(l.grade || l.building_type) && <h2 className="text-xl">{[l.grade && t("d.grade", { g: l.grade }), l.building_type, l.micro_market].filter(Boolean).join(" · ")}</h2>}
            {l.storage_types.length > 0 && <p className="mt-1 text-muted">{l.storage_types.map(typeLabel).join(" · ")}</p>}

            {/* Trust bar: only once checked, or to its owner while in review */}
            {(l.verified || l.status !== "live") && <div className="mt-6 flex items-center justify-between gap-3 border-y border-line py-5">
              <div className="flex items-center gap-3">
                <span className={`grid size-11 place-items-center rounded-2xl ${l.verified ? "bg-success/15 text-success" : "bg-warn/15 text-warn"}`}>
                  {l.verified ? <ShieldCheck className="size-5" /> : <ShieldAlert className="size-5" />}
                </span>
                <div>
                  <p className="font-bold">{l.verified ? t("d.verifiedT") : t("d.reviewT")}</p>
                  <p className="text-sm text-muted">{l.verified ? t("d.verifiedD") : t("d.reviewD")}</p>
                </div>
              </div>
              <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold ${l.verified ? "bg-mint/10 text-mint" : "bg-amber/15 text-amber"}`}>{l.verified ? <><BadgeCheck className="size-4" /> {t("c.verified")}</> : t("c.review")}</span>
            </div>}

            {video && (
              <section id="video" className="mt-8 scroll-mt-24 first:mt-0">
                <h2 className="text-xl">{t("d.video")}</h2>
                <VideoPlayer video={video} poster={l.photos[0]} name={l.name} />
              </section>
            )}

            {/* Spec tiles */}
            <section className="mt-8">
              <div className="flex items-end justify-between"><h2 className="text-xl">{t("d.specs")}</h2>{details.length > 0 && <a href="#details" className="text-sm font-bold text-muted hover:text-brand">{t("d.viewAll")}</a>}</div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {specs.map(({ icon: Icon, k, v, c }) => (
                  <div key={k} className="rounded-xl border border-line p-4">
                    <span className={`tile-icon ${c}`}><Icon className="size-5" /></span>
                    <p className="mt-4 text-xs font-semibold text-muted">{k}</p>
                    <p className="text-lg font-semibold">{v}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Flags */}
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                [l.inside_midc, Building2, t("d.midc")],
                [l.container_40ft, Container, t("d.container")],
                [l.fire_noc, Flame, l.fire_noc_expiry ? t("d.nocTill", { d: date(l.fire_noc_expiry) }) : t("d.noc")],
                [l.flex_enabled, Zap, l.flex_rate_pallet ? t("d.flexRate", { r: l.flex_rate_pallet }) : t("d.flexPlain")],
              ].filter(([on]) => on).map(([, Icon, t]) => {
                const I = Icon as typeof Zap;
                return <span key={t as string} className="chip"><span className="grid size-6 place-items-center rounded-full bg-lime"><I className="size-3.5 text-ink" /></span>{t as string}</span>;
              })}
            </div>

            {l.description && (
              <section className="mt-8">
                <h2 className="text-xl">{t("d.about")}</h2>
                <p className="mt-3 leading-relaxed text-muted">{l.description}</p>
              </section>
            )}

            {details.length > 0 && <section className="mt-8">
              <h2 id="details" className="scroll-mt-24 text-xl">{t("d.building")}</h2>
              <dl className="card mt-4 grid gap-x-8 !rounded-3xl p-5 sm:grid-cols-2">
                {details.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-line py-3 text-sm last:border-0 sm:[&:nth-last-child(2)]:border-0">
                    <dt className="text-muted">{k}</dt><dd className="text-right font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>}

            {amenities.length > 0 && (
              <section className="mt-8">
                <h2 className="text-xl">{t("d.amenities")}</h2>
                <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {amenities.map((a) => <li key={a} className="flex items-center gap-2 text-sm font-semibold"><CheckCircle2 className="size-4 text-success" />{a}</li>)}
                </ul>
              </section>
            )}

            <section className="mt-8">
              <h2 className="text-xl">{t("d.location")}</h2>
              {nearby.length > 0 && (
                <div className="mt-4 grid gap-3 sm:grid-cols-4">
                  {nearby.map(([I, k, v, ft]) => (
                    <div key={k} className="rounded-xl border border-line p-4">
                      <I className="size-5" />
                      <p className="mt-2 text-xs font-semibold text-muted">{k}</p>
                      <p className="font-extrabold">{ft ? `${v} ft` : `~${Math.max(1, Math.round(Number(v)))} km`}</p>
                    </div>
                  ))}
                </div>
              )}
              {l.landmarks.length > 0 && (
                <p className="mt-4 text-sm text-muted">{t("d.near")} <b className="text-ink">{l.landmarks.join(" · ")}</b></p>
              )}
              <div className="mt-4 overflow-hidden rounded-[1.75rem] border border-line">
                {centre && <div className="h-72"><MiniMap centre={centre} label={l.micro_market!} /></div>}
                <div className="flex flex-col gap-4 bg-ice p-5 sm:flex-row sm:items-center">
                  <span className="tile-icon shrink-0 bg-white text-brand"><LockKeyhole className="size-5" /></span>
                  <div className="flex-1"><p className="font-bold">{t("d.areaT")}</p><p className="text-sm text-muted">{t("d.areaD")}</p></div>
                  <a href="#request" className="btn btn-primary">{t("d.areaCta")}</a>
                </div>
              </div>
            </section>
          </div>

          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <RequestPanel loggedIn={!!user} profileOk={profileDone(profile)} isOwner={user?.id === l.owner_id} sale={sale}
              l={{ id: l.id, rent_psf: l.rent_psf, cam_psf: l.cam_psf, deposit_months: l.deposit_months, lock_in_months: l.lock_in_months, escalation_pct: l.escalation_pct, area_available: l.area_available, area_min: l.area_min }} />
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted"><Warehouse className="size-3.5" /> {t("d.listed", { d: date(l.created_at) })}{l.available_from && <> · <CalendarDays className="size-3.5" /> {t("d.availableOn", { d: date(l.available_from) })}</>}</p>
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-extrabold tracking-tight">{t("d.similar")}</h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s) => <ListingCard key={s.id} l={s} />)}
            </div>
          </section>
        )}
      </main>

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-3 border-t border-line bg-white px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
        <p className="leading-none"><span className="text-[11px] font-semibold text-muted">{t("d.price")}</span><br />{sale ? <b className="text-lg font-semibold">{sale}</b> : l.rent_psf ? <><b className="text-xl font-semibold">₹{l.rent_psf}</b><span className="text-xs font-semibold text-muted"> {t("c.perMo")}</span></> : <b className="text-lg font-semibold">{t("c.onRequest")}</b>}</p>
        <a href="#request" className="btn btn-primary !px-7 !py-3.5">{sale ? t("r.enquire") : t("d.getQuote")}</a>
      </div>
      <Footer />
    </>
  );
}
