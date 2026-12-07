import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { STORAGE_TYPES } from "@/lib/data";
import { getT } from "@/lib/i18n/server";
import { TYPE_KEY } from "@/lib/i18n";

/** Icon row under the search: one tap filters the home grid by storage type. */
export async function CategoryBar({ type, flex }: { type?: string; flex?: boolean }) {
  const { t } = await getT();
  const href = (name: string) => {
    const q = new URLSearchParams({ ...(name && { type: name }), ...(flex && { flex: "1" }) }).toString();
    return q ? `/?${q}` : "/";
  };
  const items = [{ name: "", icon: LayoutGrid, label: t("f.all") }, ...STORAGE_TYPES.map((s) => ({ name: s.name, icon: s.icon, label: t(TYPE_KEY[s.name]) }))];
  return (
    <nav aria-label={t("s.type")} className="no-scrollbar flex gap-7 overflow-x-auto overflow-y-hidden border-b border-line px-4 sm:gap-9 sm:px-6 lg:px-10">
      {items.map(({ name, icon: Icon, label }) => {
        const on = (type ?? "") === name;
        return (
          <Link key={name} href={href(name)} scroll={false} aria-current={on ? "true" : undefined}
            className={`relative flex shrink-0 flex-col items-center gap-1.5 border-b-2 pb-3 pt-4 text-xs font-semibold transition ${on ? "underline-in border-transparent text-brand" : "border-transparent text-muted hover:border-line hover:text-ink"}`}>
            <Icon className="size-6" strokeWidth={1.6} /> {label}
          </Link>
        );
      })}
    </nav>
  );
}
