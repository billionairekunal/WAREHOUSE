import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { cache } from "react";
import { CARD_FIELDS, DETAIL_FIELDS, type CardListing, type Listing } from "@/lib/data";
import { publicClient } from "@/lib/supabase/server";
import { WarehouseView } from "./WarehouseView";

/**
 * A public listing and its similar spaces, exactly as a signed-out visitor may see them, so one saved page fits everyone.
 * Remade when a listing changes, or after an hour. Drafts and listings in review open at /preview/[id] instead.
 */
const publicListing = unstable_cache(async (id: string) => {
  const db = publicClient();
  const { data: l, error } = await db.from("listings").select(DETAIL_FIELDS).eq("id", id).maybeSingle<Listing>();
  if (error) throw new Error(error.message); // never save a failed lookup as "not found"
  if (!l) return null;
  const { data: similar } = await db.from("listings").select(CARD_FIELDS).eq("status", "live").neq("id", id).overlaps("storage_types", l.storage_types).limit(3);
  return { l, similar: (similar ?? []) as CardListing[] };
}, ["public-listing"], { revalidate: 3600, tags: ["listings"] });

// shared by generateMetadata and the page, so it runs once
const load = cache(async (id: string) => (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id) ? publicListing(id) : null));

/** Live listings are made ready when the site is published; later ones on their first visit. */
export async function generateStaticParams() {
  const { data } = await publicClient().from("listings").select("id").eq("status", "live").limit(200);
  return (data ?? []).map(({ id }) => ({ id: id as string }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/warehouse/[id]">): Promise<Metadata> {
  const r = await load((await params).id);
  return r ? { title: `${r.l.name}, ${r.l.micro_market ?? r.l.city}`, description: r.l.description ?? undefined } : {};
}

export default async function WarehousePage({ params }: PageProps<"/[lang]/warehouse/[id]">) {
  const r = await load((await params).id);
  if (!r) notFound();
  return <WarehouseView {...r} />;
}
