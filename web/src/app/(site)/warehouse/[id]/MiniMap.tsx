"use client";
import dynamic from "next/dynamic";
import { useMemo } from "react";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false, loading: () => <div className="h-full animate-pulse bg-ice/40" /> });

/** Shades the whole area; never a pin on the building. */
export function MiniMap({ centre, label }: { centre: [number, number]; label: string }) {
  const pins = useMemo(() => [{ id: "x", lat: centre[0], lng: centre[1], label, radius: 2500 }], [centre, label]);
  return <MapView pins={pins} cooperative />;
}
