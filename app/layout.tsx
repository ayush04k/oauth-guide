import type { Metadata, Viewport } from "next";
import "@fontsource/atkinson-hyperlegible-next/latin-400.css";
import "@fontsource/atkinson-hyperlegible-next/latin-600.css";
import "@fontsource/atkinson-hyperlegible-next/latin-800.css";
import "@fontsource/atkinson-hyperlegible-next/latin-ext-400.css";
import { KeyRound } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "OAuth approval guides",
  description: "Researched guides to OAuth app setup and approval, with evidence labels.",
  referrer: "no-referrer",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <a href="/">
            <KeyRound size={20} aria-hidden="true" /> OAuth approval guides
          </a>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
