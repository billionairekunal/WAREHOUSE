import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Page not found · Urja Logistics", robots: { index: false } };

/** Wrong addresses (often bots): one small saved page, no code runs. */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="grid min-h-dvh place-items-center px-4 text-center">
        <main>
          <h1 className="text-2xl">Page not found</h1>
          <p className="mt-2 text-muted">This page does not exist or has moved.</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full load: this page has no app layout */}
          <a href="/" className="btn btn-primary mt-6">See all spaces</a>
        </main>
      </body>
    </html>
  );
}
