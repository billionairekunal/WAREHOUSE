import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DETAIL_FIELDS, type Listing } from "@/lib/data";
import { getSession } from "@/lib/supabase/server";
import { WarehouseView } from "../../warehouse/[id]/WarehouseView";

export const metadata: Metadata = { title: "Preview", robots: { index: false } };

/** Any listing the signed-in person may read (their own, or all for an admin), including drafts. Always fresh. */
export default async function PreviewPage({ params }: PageProps<"/[lang]/preview/[id]">) {
  const { supabase } = await getSession();
  const { data: l } = await supabase.from("listings").select(DETAIL_FIELDS).eq("id", (await params).id).maybeSingle<Listing>();
  if (!l) notFound();
  return <WarehouseView l={l} similar={[]} />;
}
