import Link from "next/link";
import { getT } from "@/lib/i18n/server";

/** A listing that is gone, or a mistyped listing address. */
export default async function NotFound() {
  const { t } = await getT();
  return (
    <main className="grid place-items-center px-4 py-24 text-center">
      <h1 className="text-xl">{t("nf.title")}</h1>
      <p className="mt-2 max-w-sm text-muted">{t("nf.text")}</p>
      <Link href="/" className="btn btn-dark mt-6">{t("nav.findSpace")}</Link>
    </main>
  );
}
