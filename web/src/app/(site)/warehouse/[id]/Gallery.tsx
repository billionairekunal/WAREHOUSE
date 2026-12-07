"use client";
import Image from "next/image";
import { useRef } from "react";
import { Images, X } from "lucide-react";
import { img } from "@/lib/data";
import { useT } from "@/lib/i18n/client";

/** Phone: swipe through photos. Desktop: photo grid. Tapping any photo opens all of them full screen. */
export function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const { t } = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = photos.length ? photos : [""];
  const shown = list.slice(0, list.length >= 5 ? 5 : list.length >= 3 ? 3 : list.length);
  const open = () => dialog.current?.showModal();
  const alt = (n: number) => `${name}, ${t("d.photo", { n: n + 1, total: list.length })}`;

  return (
    <>
      <div className="relative">
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory overflow-x-auto sm:hidden">
          {list.map((p, n) => (
            <button key={n} type="button" onClick={open} className="relative aspect-[4/3] w-full shrink-0 snap-center bg-surface">
              <Image src={img(p, 900)} alt={alt(n)} fill priority={n === 0} sizes="100vw" className="object-cover" />
            </button>
          ))}
        </div>
        <div className={`hidden h-[clamp(320px,42vw,480px)] gap-2 overflow-hidden rounded-2xl sm:grid ${
          shown.length === 5 ? "grid-cols-4 grid-rows-2" : shown.length === 3 ? "grid-cols-3 grid-rows-2" : shown.length === 2 ? "grid-cols-2" : ""}`}>
          {shown.map((p, n) => (
            <button key={n} type="button" onClick={open} className={`relative bg-surface transition hover:brightness-90 ${n === 0 && shown.length > 2 ? "col-span-2 row-span-2" : ""}`}>
              <Image src={img(p, n === 0 ? 1400 : 700)} alt={alt(n)} fill priority={n === 0} sizes={n === 0 ? "60vw" : "30vw"} className="object-cover" />
            </button>
          ))}
        </div>
        {list.length > 1 && (
          <span className="pointer-events-none absolute bottom-3 right-0 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold shadow-sm sm:right-4">
            <Images className="size-4" /> {list.length}
          </span>
        )}
      </div>

      <dialog ref={dialog} aria-label={name} className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-white">
        <form method="dialog" className="sticky top-0 z-10 bg-white p-3">
          <button aria-label={t("f.close")} className="grid size-10 place-items-center rounded-full hover:bg-surface"><X className="size-5" /></button>
        </form>
        <div className="mx-auto max-w-4xl space-y-3 px-4 pb-10">
          {list.map((p, n) => (
            <div key={n} className="relative aspect-[3/2] overflow-hidden rounded-xl bg-surface">
              <Image src={img(p, 1400)} alt={alt(n)} fill sizes="(max-width: 900px) 100vw, 900px" className="object-cover" />
            </div>
          ))}
        </div>
      </dialog>
    </>
  );
}
