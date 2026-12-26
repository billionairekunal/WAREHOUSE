import { unstable_cache } from "next/cache";
import { publicClient } from "@/lib/supabase/server";
import { CARD_FIELDS, MICRO_MARKETS } from "@/lib/data";

/** Live listings for a set of filters: public data, cached per filter combination until a listing changes (or an hour). */
export const findListings = unstable_cache(async (f: Record<string, string>) => {
  const p = (k: string) => f[k] ?? "";
  let q = publicClient().from("listings").select(CARD_FIELDS).eq("status", "live");
  if (p("type")) q = q.contains("storage_types", [p("type")]);
  if (MICRO_MARKETS.includes(p("market"))) q = q.eq("micro_market", p("market")); // exact, so "Phase I" does not match "Phase II"
  else if (p("market")) q = q.ilike("micro_market", `%${p("market").replace(/[%_,()]/g, "")}%`);
  // free text: match name, area or type, never the private address (strip characters that would break the filter syntax)
  const text = p("q").replace(/[%_,().*"\:]/g, " ").trim().slice(0, 80);
  if (MICRO_MARKETS.includes(p("q"))) q = q.eq("micro_market", p("q"));
  else if (text) q = q.or(["name", "micro_market", "primary_type", "city"].map((c) => `${c}.ilike.%${text}%`).join(","));
  if (p("area")) q = q.gte("area_available", Number(p("area")) || 0);
  if (p("max_rent")) q = q.lte("rent_psf", Number(p("max_rent")) || 0);
  if (p("min_height")) q = q.gte("clear_height_m", Number(p("min_height")) || 0);
  if (p("min_docks")) q = q.gte("docks", Number(p("min_docks")) || 0);
  if (/^\d{4}-\d{2}-\d{2}$/.test(p("from"))) q = q.or(`available_from.is.null,available_from.lte.${p("from")}`); // no date given: ask us
  if (p("midc")) q = q.eq("inside_midc", true);
  if (p("verified")) q = q.eq("verified", true);
  if (p("flex")) q = q.eq("flex_enabled", true);

  const sort = p("sort");
  q = sort === "price_asc" ? q.order("rent_psf", { ascending: true })
    : sort === "price_desc" ? q.order("rent_psf", { ascending: false })
    : sort === "area_desc" ? q.order("area_available", { ascending: false })
    : sort === "newest" ? q.order("created_at", { ascending: false })
    : q.order("verified", { ascending: false }).order("created_at", { ascending: false });

  const { data, error } = await q.limit(60);
  if (error) throw new Error(error.message); // never save a failed lookup as "no listings"
  return data;
}, ["search-area-only"], { revalidate: 3600, tags: ["listings"] });
