import Link from "next/link";
import { Warehouse } from "lucide-react";

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2 text-sky" aria-label="Chakan MIDC Force home">
      <Warehouse className="size-8" strokeWidth={2.2} />
      <span className="text-base font-bold tracking-tight sm:text-lg">Chakan MIDC Force</span>
    </Link>
  );
}
