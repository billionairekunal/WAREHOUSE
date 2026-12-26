import Link from "next/link";
import { SunMark } from "./Logo";
import { getT } from "@/lib/i18n/server";

export async function Footer() {
  const { t } = await getT();
  const columns: [string, [string, string][]][] = [
    [t("footer.tenants"), [[t("nav.findSpace"), "/"], [t("nav.flex"), "/?flex=1"], [t("nav.dashboard"), "/dashboard"]]],
    [t("footer.owners"), [[t("nav.listYourSpace"), "/list-space"], [t("owners.create"), "/signup?role=owner"], [t("footer.ownerDashboard"), "/dashboard"]]],
    [t("footer.markets"), [["Chakan MIDC", "/search?market=Chakan"], ["Talegaon MIDC", "/search?market=Talegaon"], ["Bhosari MIDC", "/search?market=Bhosari"]]],
  ];
  return (
    <footer className="relative mt-12 overflow-hidden bg-navy px-4 text-white pb-28 pt-10 sm:px-6 lg:px-10 lg:pb-8">
      <SunMark className="pointer-events-none absolute -right-16 top-32 w-52 text-sky sm:bottom-0 sm:right-[6%] sm:top-auto sm:w-72 sm:translate-y-[12%]" />
      <div className="relative mx-auto max-w-[1680px]">
        <p className="display mb-8 text-3xl font-[800]">Urja Logistics</p>
        <div className="grid gap-8 sm:max-w-[60%] sm:grid-cols-3">
          {columns.map(([title, links]) => (
            <div key={title}>
              <p className="text-sm font-semibold">{title}</p>
              <ul className="mt-3 space-y-2.5 text-sm text-white/75">
                {links.map(([label, href]) => <li key={label}><Link prefetch={href.startsWith("/?") || href === "/" ? undefined : false} href={href} className="transition hover:text-white hover:underline">{label}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-white/70">© {new Date().getFullYear()} Urja Logistics. {t("footer.rights")}</p>
      </div>
    </footer>
  );
}
