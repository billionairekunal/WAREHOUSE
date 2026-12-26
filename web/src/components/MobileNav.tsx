"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Search, Heart, UserRound } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { barePath, type Key } from "@/lib/i18n";

const items = [
  { href: "/", label: "Explore", key: "mnav.explore", icon: Search },
  { href: "/saved", label: "Saved", key: "mnav.saved", icon: Heart },
  { href: "/dashboard", label: "Account", key: "mnav.account", icon: UserRound },
];

function Bar() {
  const path = barePath(usePathname());
  const { t } = useT();
  if (path.startsWith("/warehouse/")) return null; // detail page has its own sticky CTA bar
  const isActive = (href: string, label: string) => {
    const base = href.split("?")[0];
    if (base === "/") return path === "/" || path.startsWith("/search");
    if (label === "Account") return path.startsWith("/dashboard") || path === "/login" || path === "/signup";
    return path.startsWith(base);
  };
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto flex max-w-sm items-center justify-around">
        {items.map(({ href, label, key, icon: Icon }) => {
          const active = isActive(href, label);
          return (
            <li key={label}>
              <Link prefetch={href === "/" ? undefined : false} href={href} aria-current={active ? "page" : undefined}
                className={`flex min-w-20 flex-col items-center gap-1 pb-2.5 pt-3 text-[11px] font-semibold ${active ? "text-brand" : "text-muted"}`}>
                <Icon className="size-6" strokeWidth={active ? 2.2 : 1.8} /> {t(key as Key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Simple bottom tab bar, phones only. */
export function MobileNav() {
  return <Suspense><Bar /></Suspense>;
}
