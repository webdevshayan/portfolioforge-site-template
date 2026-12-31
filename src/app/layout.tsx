import type { Metadata } from "next";

import { loadEmbeddedPortfolio } from "@/lib/portfolio";

import "./globals.css";

/**
 * Root layout of the deployed portfolio site: the theme comes from the
 * embedded portfolio's prefs (data-theme on <html>), rendered server-side
 * — the theme is build-time data here, not a query param.
 */
export async function generateMetadata(): Promise<Metadata> {
  const stored = await loadEmbeddedPortfolio();
  const displayName = stored.data.user.name ?? stored.data.user.login;
  return {
    title: {
      default: `${displayName} — developer portfolio`,
      template: "%s — developer portfolio",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const stored = await loadEmbeddedPortfolio();

  return (
    <html lang="en" data-theme={stored.prefs.theme}>
      <body>{children}</body>
    </html>
  );
}
