import type { Metadata, Viewport } from "next";
import "@fontsource-variable/anek-latin/wdth.css";
import "@fontsource/fira-sans/600.css";
import "@fontsource/fira-sans/700.css";
import "@fontsource/fira-sans/800-italic.css";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "./globals.css";
import { siteUrl } from "@/lib/settings";

export const dynamic = "force-dynamic"; // prices and stock are always read live

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Shivtech Publications | Std. 10, 11, 12 and Computer Books", template: "%s | Shivtech Publications" },
  description: "Buy Shivtech Publications books online: Std. 10 SSC, Std. 11 and 12 Science, and computer books for Std. 1 to 10.",
  openGraph: { type: "website", siteName: "Shivtech Publications", locale: "en_IN" },
};
export const viewport: Viewport = { themeColor: "#06408f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
