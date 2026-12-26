import { getRequestT } from "@/lib/i18n/server";
import { DATE_LOCALE } from "@/lib/i18n";
import { loadNav } from "@/lib/nav";
import { getSession, profileDone } from "@/lib/supabase/server";
import type { Me } from "@/components/Me";

/** Everything personal on the public pages, for the signed-in visitor only. The browser calls it only when signed in. */
export async function GET() {
  const { supabase, user, profile } = await getSession();
  const headers = { "Cache-Control": "private, no-store" };
  if (!user) return Response.json(null, { headers });
  const { t, lang } = await getRequestT();
  const role = profile?.role ?? "tenant";
  const [nav, favs, mine] = await Promise.all([
    loadNav(supabase, user.id, role, t, DATE_LOCALE[lang]),
    supabase.from("favorites").select("listing_id").eq("user_id", user.id),
    supabase.from("listings").select("id").eq("owner_id", user.id),
  ]);
  const me: Me = {
    name: profile?.full_name ?? null, sub: profile?.company_name || user.email, initial: (profile?.full_name || user.email || "?").slice(0, 1).toUpperCase(),
    role, profileOk: profileDone(profile), alerts: nav.alerts, pendingApprovals: nav.pendingApprovals,
    saved: (favs.data ?? []).map((f) => f.listing_id as string), mine: (mine.data ?? []).map((l) => l.id as string),
  };
  return Response.json(me, { headers });
}
