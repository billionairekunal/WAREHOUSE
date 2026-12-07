import Link from "next/link";

/** Shutter Sun: a rising sun sliced by a warehouse roller shutter. Colour comes from the text colour. */
export function SunMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="6 6 88 83" fill="currentColor" aria-hidden className={`sun-mark ${className}`}>
      <path d="M6.18 46A44 44 0 0 1 93.82 46Z" />
      <path d="M6 50H94A44 44 0 0 1 92.6 61H7.4A44 44 0 0 1 6 50Z" />
      <path d="M9.42 67H90.58A44 44 0 0 1 85.5 76H14.5A44 44 0 0 1 9.42 67Z" />
      <path d="M20.9 83H79.1A44 44 0 0 1 70.37 89H29.63A44 44 0 0 1 20.9 83Z" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Urja Logistics home">
      <SunMark className="h-8 w-auto text-sky sm:h-9" />
      <span className="display whitespace-nowrap text-lg font-[800] leading-none sm:text-[1.35rem]">Urja Logistics</span>
    </Link>
  );
}
