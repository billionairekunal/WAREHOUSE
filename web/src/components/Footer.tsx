import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export async function Footer() {
  const { t } = await getT();
  const columns: [string, [string, string][]][] = [
    [t("footer.tenants"), [[t("nav.findSpace"), "/"], [t("nav.flex"), "/?flex=1"], [t("nav.dashboard"), "/dashboard"]]],
    [t("footer.owners"), [[t("nav.listYourSpace"), "/list-space"], [t("owners.create"), "/signup?role=owner"], [t("footer.ownerDashboard"), "/dashboard"]]],
    [t("footer.markets"), [["Chakan MIDC", "/search?market=Chakan"], ["Talegaon MIDC", "/search?market=Talegaon"], ["Bhosari MIDC", "/search?market=Bhosari"]]],
  ];
  return (
    <footer className="mt-12 border-t border-line bg-surface px-4 pb-28 pt-10 sm:px-6 lg:px-10 lg:pb-8">
      <div className="mx-auto max-w-[1680px]">
        <div className="grid gap-8 sm:grid-cols-3">
          {columns.map(([title, links]) => (
            <div key={title}>
              <p className="text-sm font-semibold">{title}</p>
              <ul className="mt-3 space-y-2.5 text-sm">
                {links.map(([label, href]) => <li key={label}><Link href={href} className="hover:underline">{label}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-8 border-t border-line pt-6 text-sm text-muted">© {new Date().getFullYear()} Chakan MIDC Force. {t("footer.rights")}</p>
      </div>
    </footer>
  );
}
