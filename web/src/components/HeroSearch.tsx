"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, MapPin, Search, Sparkles, X } from "lucide-react";
import { MICRO_MARKETS, STORAGE_TYPES } from "@/lib/data";
import { MobileSearch } from "./MobileSearch";
import { Calendar, addDays, prettyDate } from "./Calendar";
import { buildSearchUrl, type SearchBase } from "@/lib/searchParams";
import { useT } from "@/lib/i18n/client";
import { DATE_LOCALE, TYPE_KEY, type Key } from "@/lib/i18n";

const SIZES = [2000, 5000, 10000, 25000, 50000, 100000];
const WHEN: [Key, number | null][] = [["s.immediately", 0], ["s.in1", 30], ["s.in3", 90], ["s.anyTime", null]];
const k = (n: number) => (n >= 1000 ? `${n / 1000}K` : String(n));

type Panel = "where" | "type" | "size" | "when" | null;

/**
 * Main search pill: where, storage type, space needed, move-in.
 * Every field opens a custom panel in the site's style (no browser-default dropdowns or date pickers).
 */
export function HeroSearch({ count, base }: { count: number; base?: SearchBase }) {
  const router = useRouter();
  const { t, lang } = useT();
  const root = useRef<HTMLDivElement>(null);
  const whereInput = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState<Panel>(null);
  const flex = !!base?.flex;
  const [place, setPlace] = useState(base?.q ?? base?.market ?? "");
  const [type, setType] = useState(base?.type ?? "");
  const [area, setArea] = useState(base?.area ?? "");
  const [from, setFrom] = useState(base?.from ?? "");
  const [active, setActive] = useState(0);

  // close panels on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const matches = (place.trim()
    ? MICRO_MARKETS.filter((m) => m.toLowerCase().includes(place.trim().toLowerCase()))
    : MICRO_MARKETS).slice(0, 7);
  const typeInfo = STORAGE_TYPES.find((t) => t.name === type);
  const submit = () => {
    setOpen(null);
    router.push(buildSearchUrl(base, { q: place, type, area, from, flex }), { scroll: false });
  };
  const pickPlace = (m: string) => { setPlace(m); setOpen("type"); };

  return (
    <>
    <MobileSearch count={count} base={base} />
    <div className="hidden sm:block" ref={root}>
      <form onSubmit={(e) => { e.preventDefault(); submit(); }}
        className="relative z-30 mx-auto flex max-w-4xl items-center rounded-full border border-line bg-white shadow-[0_3px_12px_rgb(0_0_0/0.1)]">
        <div className="flex min-w-0 flex-1 items-center">
          {/* Where */}
          <Field label={t("s.location")} active={open === "where"} className="flex-[1.4]"
            onActivate={() => { setOpen("where"); whereInput.current?.focus(); }}>
            <input ref={whereInput} value={place} autoComplete="off"
              role="combobox" aria-expanded={open === "where"} aria-controls="where-list" aria-autocomplete="list"
              onFocus={() => setOpen("where")}
              onChange={(e) => { setPlace(e.target.value); setActive(0); setOpen("where"); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setOpen("where"); setActive((a) => Math.min(a + 1, matches.length - 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
                if (e.key === "Enter" && open === "where" && matches[active]) { e.preventDefault(); pickPlace(matches[active]); }
              }}
              placeholder={t("s.placeholder")}
              className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
            {place && (
              <button type="button" onClick={(e) => { e.stopPropagation(); setPlace(""); whereInput.current?.focus(); }} aria-label={t("s.clearLocation")}
                className="-my-1 grid size-7 shrink-0 place-items-center rounded-full text-muted hover:bg-line"><X className="size-3.5" /></button>
            )}
            {open === "where" && (
              <Pop className="w-[min(24rem,90vw)]">
                <p className="px-3 pb-1 pt-1 text-[11px] font-bold uppercase tracking-wider text-muted">{place.trim() ? t("s.matching") : t("s.popularAreas")}</p>
                <ul id="where-list" role="listbox">
                  {matches.map((m, i) => (
                    <li key={m} role="option" aria-selected={i === active}>
                      <button type="button" onMouseEnter={() => setActive(i)} onClick={() => pickPlace(m)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${i === active ? "bg-surface" : ""}`}>
                        <span className="tile-icon size-9 bg-surface text-ink"><MapPin className="size-4" /></span>
                        <span className="flex-1"><b className="block text-sm">{m}</b><span className="text-xs text-muted">{t("s.region")}</span></span>
                        {place === m && <Check className="size-4 text-brand" />}
                      </button>
                    </li>
                  ))}
                  {!matches.length && (
                    <li><button type="button" onClick={() => setOpen("type")} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-surface">
                      <span className="tile-icon size-9 bg-surface text-muted"><Search className="size-4" /></span>
                      <span className="text-sm">{t("s.searchFor", { q: place })}</span>
                    </button></li>
                  )}
                </ul>
              </Pop>
            )}
          </Field>

          <Divider />
          {/* What */}
          <Field label={t("s.type")} button active={open === "type"} onActivate={() => setOpen(open === "type" ? null : "type")}>
            <span className="flex items-center justify-between gap-1">
              <span className={`truncate text-sm ${type ? "text-ink" : "text-muted"}`}>{typeInfo ? t(TYPE_KEY[typeInfo.name]) : t("s.anyType")}</span>
            </span>
            {open === "type" && (
              <Pop className="w-[min(34rem,80vw)]">
                <p className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-muted">{t("s.whatStore")}</p>
                <div className="grid grid-cols-3 gap-2">
                  {[{ name: "", short: "Any type", icon: Sparkles, tint: "bg-surface text-ink" }, ...STORAGE_TYPES].map((ty) => {
                    const on = type === ty.name;
                    return (
                      <button key={ty.short} type="button" aria-pressed={on} onClick={() => { setType(ty.name); setOpen("size"); }}
                        className={`flex items-center gap-2.5 rounded-2xl border-2 p-2.5 text-left transition ${on ? "border-navy bg-navy/5" : "border-transparent hover:bg-surface"}`}>
                        <span className={`tile-icon size-9 shrink-0 ${ty.tint}`}><ty.icon className="size-4" /></span>
                        <span className="text-[13px] font-bold leading-tight">{ty.name ? t(TYPE_KEY[ty.name]) : t("type.any")}</span>
                      </button>
                    );
                  })}
                </div>
              </Pop>
            )}
          </Field>

          <Divider />
          {/* How much */}
          <Field label={t("s.space")} active={open === "size"} onActivate={() => setOpen("size")}>
            <input type="number" min={100} step={100} inputMode="numeric" value={area}
              onFocus={() => setOpen("size")} onChange={(e) => setArea(e.target.value)}
              placeholder={flex ? "2,000" : "20,000"}
              className="w-full bg-transparent text-sm text-ink outline-none [appearance:textfield] placeholder:text-muted [&::-webkit-inner-spin-button]:appearance-none" />
            {open === "size" && (
              <Pop className="w-72">
                <p className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-muted">{t("s.atLeast")}</p>
                <div className="grid grid-cols-3 gap-2">
                  {SIZES.map((s) => {
                    const on = Number(area) === s;
                    return (
                      <button key={s} type="button" aria-pressed={on} onClick={() => { setArea(String(s)); setOpen("when"); }}
                        className={`rounded-full border-2 py-2 text-sm font-bold transition ${on ? "border-navy bg-navy text-white" : "border-line hover:border-ink"}`}>
                        {k(s)}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 px-1 text-xs text-muted">{t("s.exactHint")}</p>
                {area && <button type="button" onClick={() => setArea("")} className="mt-2 px-1 text-xs font-bold text-brand">{t("s.clearSize")}</button>}
              </Pop>
            )}
          </Field>

          <Divider />
          {/* When */}
          <Field label={t("s.moveIn")} button active={open === "when"}
            onActivate={() => setOpen(open === "when" ? null : "when")}>
            <span className="flex items-center justify-between gap-1">
              <span className={`truncate text-sm ${from ? "text-ink" : "text-muted"}`}>{from ? prettyDate(from, DATE_LOCALE[lang]) : t("s.anyTime")}</span>
            </span>
            {open === "when" && (
              <Pop className="w-80" align="right">
                <div className="grid grid-cols-2 gap-2">
                  {WHEN.map(([key, days]) => {
                    const v = days == null ? "" : addDays(days);
                    const on = from === v && (days != null || !from);
                    return (
                      <button key={key} type="button" aria-pressed={on} onClick={() => { setFrom(v); setOpen(null); }}
                        className={`rounded-full border-2 py-2 text-sm font-bold transition ${on ? "border-navy bg-navy text-white" : "border-line hover:border-ink"}`}>
                        {t(key)}
                      </button>
                    );
                  })}
                </div>
                <div className="my-3 h-px bg-line" />
                <Calendar value={from} onChange={(v) => { setFrom(v); setOpen(null); }} />
              </Pop>
            )}
          </Field>
        </div>

        <button aria-label={t("s.search")} className="btn-primary mr-2 grid size-12 shrink-0 place-items-center rounded-full transition active:scale-95">
          <Search className="size-5" strokeWidth={2.5} />
        </button>
      </form>
    </div>
    </>
  );
}

/** One field of the bar. Clicking anywhere on it opens its panel. */
function Field({ label, active, onActivate, button, className = "", children }: {
  label: string; active: boolean; onActivate: () => void; button?: boolean; className?: string; children: React.ReactNode;
}) {
  return (
    <div onClick={onActivate}
      {...(button ? {
        role: "button", tabIndex: 0, "aria-haspopup": "dialog" as const, "aria-expanded": active, "aria-label": label,
        onKeyDown: (e: React.KeyboardEvent) => { if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) { e.preventDefault(); onActivate(); } },
      } : {})}
      className={`relative min-w-0 flex-1 cursor-pointer rounded-full px-6 py-3 outline-none transition focus-visible:ring-2 focus-visible:ring-ink ${
        active ? "bg-white shadow-[var(--shadow-lift)]" : "hover:bg-surface"} ${className}`}>
      <span className="block truncate text-xs font-semibold">{label}</span>
      <span className="flex items-center gap-1">{children}</span>
    </div>
  );
}

/** Floating panel under a field, in the site's card style. */
function Pop({ children, className = "", align = "left" }: { children: React.ReactNode; className?: string; align?: "left" | "right" }) {
  return (
    <div onClick={(e) => e.stopPropagation()} role="dialog"
      className={`sheet-in absolute top-full z-50 mt-3 cursor-default rounded-[1.5rem] bg-white p-3 text-ink shadow-[var(--shadow-lift)] ring-1 ring-line ${align === "right" ? "right-0" : "left-0"} ${className}`}>
      {children}
    </div>
  );
}

const Divider = () => <span aria-hidden className="h-8 w-px shrink-0 bg-line" />;
