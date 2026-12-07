import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import { getLang } from "@/lib/i18n/server";
import { messagesFor } from "@/lib/i18n";
import { LangProvider } from "@/lib/i18n/client";
import { FirebaseInit } from "@/components/FirebaseInit";
import "./globals.css";

const body = Inter({ variable: "--font-body", subsets: ["latin"], display: "swap" });
// Hindi + Marathi; only downloaded when Devanagari text is on the page
const deva = Noto_Sans_Devanagari({ variable: "--font-deva", subsets: ["devanagari"], weight: ["400", "500", "600", "700", "800"], display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "Chakan MIDC Force · Verified warehouse space in Pune", template: "%s · Chakan MIDC Force" },
  description: "Find, compare and lease verified warehouses, open yards and flexible storage across Chakan, Talegaon, Bhosari and Pune.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${body.variable} ${deva.variable}`}>
      <body className="min-h-dvh">
        <LangProvider lang={lang} messages={messagesFor(lang)}>
        {children}
        <FirebaseInit />
        </LangProvider>
      </body>
    </html>
  );
}
