"use client";
import Image from "next/image";
import { useState } from "react";
import { Play } from "lucide-react";
import { img } from "@/lib/data";
import { useT } from "@/lib/i18n/client";
import type { Video } from "@/lib/video";

/** Our photo and play button first; the video (and any platform's player) loads only after the click. */
export function VideoPlayer({ video, poster, name }: { video: Video; poster?: string; name: string }) {
  const { t } = useT();
  const [state, setState] = useState<"idle" | "playing" | "error">("idle");
  const title = `${t("d.video")}: ${name}`;
  return (
    <div className={`relative mt-4 overflow-hidden rounded-2xl bg-navy ${video.tall ? "mx-auto aspect-[9/16] max-w-[340px]" : "aspect-video"}`}>
      {state === "idle" ? (
        <button type="button" onClick={() => setState("playing")} aria-label={`${t("d.playVideo")}: ${name}`} className="group absolute inset-0">
          <Image src={img(poster, 1400)} alt="" fill sizes="(max-width: 1024px) 100vw, 800px" className="object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-black/25 transition group-hover:bg-black/35">
            <span className="grid size-16 place-items-center rounded-full bg-white text-brand shadow-lg transition group-hover:scale-110 sm:size-20"><Play className="ml-1 size-7 fill-current sm:size-8" /></span>
          </span>
        </button>
      ) : state === "error" ? (
        <p role="alert" className="absolute inset-0 grid place-items-center p-6 text-center font-semibold text-white">{t("d.videoErr")}</p>
      ) : video.kind === "file" ? (
        <video src={video.src} title={title} controls autoPlay playsInline controlsList="nodownload" onError={() => setState("error")} className="absolute inset-0 size-full object-contain" />
      ) : (
        <iframe src={video.src} title={title} allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin" className="absolute inset-0 size-full border-0" />
      )}
    </div>
  );
}
