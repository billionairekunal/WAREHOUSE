import Link from "next/link";
import {
  Bell, CalendarClock, ClipboardCheck, FileText, Heart, LayoutDashboard, LogOut, Menu, Plus, UserRound, Warehouse,
} from "lucide-react";
import { getSession } from "@/lib/supabase/server";
import { loadNav } from "@/lib/nav";
import { signOut } from "@/app/actions";
import { Logo } from "./Logo";
import { MenuCloser } from "./MenuCloser";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { getT } from "@/lib/i18n/server";
import { DATE_LOCALE } from "@/lib/i18n";

const navLink = "rounded-full px-4 py-2.5 transition hover:bg-surface";
const menuLink = "block rounded-xl px-3 py-2.5 hover:bg-surface";
const Count = ({ n, className = "" }: { n: number; className?: string }) =>
  n > 0 ? <span className={`absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full px-1 text-[11px] font-extrabold leading-5 ${className}`}>{n > 9 ? "9+" : n}</span> : null;

/** Role-aware header: visitors, companies, owners and admins each see what they need. */
export async function Header() {
  const [{ supabase, user, profile }, { t, lang }] = await Promise.all([getSession(), getT()]);
  const role = profile?.role ?? "tenant";
  const isOwner = role === "owner" || role === "admin";
  const nav = user ? await loadNav(supabase, user.id, role, t, DATE_LOCALE[lang]) : null;
  const initial = (profile?.full_name || user?.email || "?").slice(0, 1).toUpperCase();

  const menu: [string, string, typeof Heart][] = isOwner
    ? [[t("nav.dashboard"), "/dashboard", LayoutDashboard], [t("nav.myListings"), "/dashboard?tab=listings", Warehouse], [t("nav.quoteRequests"), "/dashboard?tab=requests", FileText],
       [t("nav.siteVisits"), "/dashboard?tab=visits", CalendarClock], [t("nav.saved"), "/saved", Heart]]
    : [[t("nav.dashboard"), "/dashboard", LayoutDashboard], [t("nav.myQuotes"), "/dashboard?tab=quotes", FileText], [t("nav.siteVisits"), "/dashboard?tab=visits", CalendarClock],
       [t("nav.saved"), "/saved", Heart], [t("nav.listASpace"), "/list-space", Plus]];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white px-4 sm:px-6 lg:px-10">
      <MenuCloser />
      <div className="mx-auto flex h-16 max-w-[1680px] items-center justify-between gap-3 sm:h-[72px]">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 text-[15px] font-semibold md:flex">
          <Link href="/" className={navLink}>{t("home.allSpaces")}</Link>
          <Link href="/?flex=1" className={navLink}>{t("nav.flex")}</Link>
        </nav>

        <div className="flex items-center gap-1">
          <Link href="/list-space" className={`${navLink} hidden text-sm font-semibold lg:block`}>{t("nav.listYourSpace")}</Link>
          <LanguageSwitcher />
          {user && (
            <>
              {/* Alerts */}
              <details data-menu className="relative">
                <summary aria-label={`${t("nav.alerts")} (${nav!.alerts.length})`}
                  className="relative grid size-10 cursor-pointer list-none place-items-center rounded-full hover:bg-surface [&::-webkit-details-marker]:hidden">
                  <Bell className="size-5" /><Count n={nav!.alerts.length} className="bg-coral text-white" />
                </summary>
                <div className="card absolute -right-14 mt-3 w-[min(22rem,calc(100vw-2rem))] p-2 sm:right-0">
                  <p className="px-3 pb-1 pt-2 text-sm font-extrabold">{t("nav.attention")}</p>
                  {nav!.alerts.length ? (
                    <ul>
                      {nav!.alerts.slice(0, 6).map((a) => (
                        <li key={a.kind + a.id}>
                          <Link href={a.href} className="flex gap-3 rounded-xl px-3 py-2.5 hover:bg-surface">
                            <span className={`tile-icon size-9 shrink-0 ${a.kind === "quote" ? "bg-brand/10 text-brand" : "bg-mint/10 text-mint"}`}>
                              {a.kind === "quote" ? <FileText className="size-4" /> : <CalendarClock className="size-4" />}
                            </span>
                            <span className="min-w-0"><b className="block truncate text-sm">{a.text}</b><span className="block truncate text-xs text-muted">{a.sub}</span></span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="px-3 py-4 text-sm text-muted">{t("nav.caughtUp")}</p>}
                  <Link href="/dashboard" className="mt-1 block rounded-xl px-3 py-2 text-center text-sm font-bold text-brand hover:bg-surface">{t("nav.openDashboard")}</Link>
                </div>
              </details>
            </>
          )}

          {/* One menu for everything else */}
          <details data-menu className="relative ml-1">
            <summary aria-label={t("nav.account")}
              className="relative flex cursor-pointer list-none items-center gap-2.5 rounded-full border border-line py-1.5 pl-3 pr-1.5 transition hover:shadow-[var(--shadow-soft)] [&::-webkit-details-marker]:hidden">
              <Menu className="size-4" />
              <span className="grid size-8 place-items-center rounded-full bg-navy text-sm font-semibold text-white">{user ? initial : <UserRound className="size-4" />}</span>
              {user && <Count n={nav!.pendingApprovals} className="bg-sky text-white" />}
            </summary>
            {!user ? (
              <div className="card absolute right-0 mt-3 w-60 p-2 text-sm">
                <Link href="/signup" className={menuLink}><b>{t("nav.signUpFree")}</b></Link>
                <Link href="/login" className={menuLink}>{t("nav.signIn")}</Link>
                <hr className="my-1 border-line" />
                <Link href="/saved" className={menuLink}>{t("nav.saved")}</Link>
                <Link href="/list-space" className={menuLink}>{t("nav.listYourSpace")}</Link>
              </div>
            ) : (
                <div className="card absolute right-0 mt-3 w-64 p-2 text-sm">
                  <div className="px-3 py-2">
                    <p className="truncate font-bold">{profile?.full_name || t("nav.yourAccount")}</p>
                    <p className="truncate text-xs text-muted">{profile?.company_name || user.email}</p>
                    <p className="mt-1.5 inline-block rounded-full bg-ice px-2 py-0.5 text-xs font-bold capitalize text-royal">{t(role === "tenant" ? "role.tenant" : role === "owner" ? "role.owner" : "role.admin")}</p>
                  </div>
                  <hr className="my-1 border-line" />
                  {role === "admin" && (
                    <Link href="/admin" className="flex items-center gap-3 rounded-xl px-3 py-2 font-semibold hover:bg-surface">
                      <ClipboardCheck className="size-4 text-mint" /> {t("nav.approve")}
                      {nav!.pendingApprovals > 0 && <span className="ml-auto rounded-full bg-lime px-2 text-xs font-bold">{nav!.pendingApprovals}</span>}
                    </Link>
                  )}
                  {menu.map(([label, href, Icon]) => (
                    <Link key={href} href={href} className="flex items-center gap-3 rounded-xl px-3 py-2 font-semibold hover:bg-surface">
                      <Icon className="size-4 text-muted" /> {label}
                      {href === "/saved" && nav!.saved > 0 && <span className="ml-auto text-xs font-bold text-muted">{nav!.saved}</span>}
                    </Link>
                  ))}
                  <hr className="my-1 border-line" />
                  <form action={signOut}>
                    <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left font-semibold text-danger hover:bg-surface"><LogOut className="size-4" /> {t("nav.signOut")}</button>
                  </form>
                </div>
            )}
          </details>
        </div>
      </div>
    </header>
  );
}
