"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toggleFavorite } from "@/app/actions";
import { useMe } from "./Me";
import { useT } from "@/lib/i18n/client";

export function FavoriteButton({ id, initial = false, className = "", dark = false }: { id: string; initial?: boolean; className?: string; dark?: boolean }) {
  const { me, loading, setSaved } = useMe();
  const saved = me ? me.saved.includes(id) : initial;
  const { t } = useT();
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label={saved ? t("fav.remove") : t("fav.save")}
      aria-pressed={saved}
      disabled={pending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (loading) return;
        const signIn = () => router.push(`/login?next=${encodeURIComponent(location.pathname)}`);
        if (!me) return signIn();
        setSaved(id, !saved);
        start(async () => {
          const r = await toggleFavorite(id, saved);
          if (!r.ok) {
            setSaved(id, saved);
            if (r.error === "login") signIn();
          }
        });
      }}
      className={`grid size-10 place-items-center rounded-full backdrop-blur transition hover:scale-110 ${dark ? "bg-navy/85" : "bg-white/90"} ${className}`}
    >
      <Heart className={`size-[18px] ${saved ? "pop fill-sky text-sky" : dark ? "text-white" : "text-ink"}`} />
    </button>
  );
}
