import type { Metadata, Viewport } from "next";
import { Anek_Latin, Inter, Noto_Sans_Devanagari } from "next/font/google";
import { getLang } from "@/lib/i18n/server";
import { LANGS, messagesFor } from "@/lib/i18n";
import { LangProvider } from "@/lib/i18n/client";
import { FirebaseInit } from "@/components/FirebaseInit";
import "../globals.css";

const body = Inter({ variable: "--font-body", subsets: ["latin"], display: "swap" });
const head = Anek_Latin({ variable: "--font-head", subsets: ["latin"], display: "swap" });
// Hindi + Marathi; only downloaded when Devanagari text is on the page
const deva = Noto_Sans_Devanagari({ variable: "--font-deva", subsets: ["devanagari"], weight: ["400", "500", "600", "700", "800"], display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "Urja Logistics · Verified warehouse space in Pune", template: "%s · Urja Logistics" },
  description: "Find, compare and lease verified warehouses, open yards and flexible storage across Chakan, Talegaon, Bhosari and Pune.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

/** Every public page is made once per language and reused. */
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${body.variable} ${head.variable} ${deva.variable}`}>
      <body className="min-h-dvh">
        <LangProvider lang={lang} messages={messagesFor(lang)}>
        {children}
        <FirebaseInit />
        </LangProvider>
      </body>
    </html>
  );
}
