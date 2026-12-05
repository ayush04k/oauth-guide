import type { Metadata, Viewport } from "next";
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
        <nav>
          <a href="/">OAuth approval guides</a>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}
