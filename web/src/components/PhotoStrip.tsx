"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { img } from "@/lib/data";
import { useT } from "@/lib/i18n/client";

/** Swipeable photos (native scroll-snap) with dots. Devices with a mouse also get arrows. Fills its positioned parent. */
export function PhotoStrip({ photos, name, sizes, width = 700, priority = false }: {
  photos: string[]; name: string; sizes: string; width?: number; priority?: boolean;
}) {
  const { t } = useT();
  const strip = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const list = photos.length ? photos : [""];

  const go = (e: React.MouseEvent, d: number) => {
    // the strip sits inside a link (card) or a tap-to-open area (listing page)
    e.preventDefault();
    e.stopPropagation();
    const el = strip.current!;
    el.scrollTo({ left: (i + d) * el.clientWidth, behavior: "smooth" });
  };
  const arrow = "absolute top-1/2 hidden size-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-md transition hover:scale-105 hover:bg-white [@media(hover:hover)]:grid";

  return (
    <>
      <div ref={strip} onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="no-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain">
        {list.map((p, n) => (
          <div key={n} className="relative h-full w-full shrink-0 snap-center snap-always">
            <Image src={img(p, width)} alt={n === 0 ? name : `${name}, ${t("d.photo", { n: n + 1, total: list.length })}`} fill
              priority={priority && n === 0} draggable={false} sizes={sizes} className="object-cover" />
          </div>
        ))}
      </div>
      {list.length > 1 && (
        <>
          {i > 0 && <button type="button" aria-label={t("d.prevPhoto")} onClick={(e) => go(e, -1)} className={`${arrow} left-2.5`}><ChevronLeft className="size-4" /></button>}
          {i < list.length - 1 && <button type="button" aria-label={t("d.nextPhoto")} onClick={(e) => go(e, 1)} className={`${arrow} right-2.5`}><ChevronRight className="size-4" /></button>}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center gap-1.5 bg-gradient-to-t from-black/35 to-transparent pb-3 pt-8">
            {list.map((_, n) => <span key={n} className={`size-1.5 rounded-full bg-white transition ${n === i ? "scale-125" : "opacity-60"}`} />)}
          </div>
        </>
      )}
    </>
  );
}
