import type { Metadata } from "next";

import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { loadEmbeddedPortfolio } from "@/lib/portfolio";

/**
 * The deployed portfolio: renders the embedded copy of the forge's
 * PortfolioView against portfolio.json. Zero GitHub calls, zero secrets —
 * the payload is fetched once at build time (scripts/fetch-data.mjs) or
 * committed directly (README fallback path).
 */
export async function generateMetadata(): Promise<Metadata> {
  const stored = await loadEmbeddedPortfolio();
  const displayName = stored.data.user.name ?? stored.data.user.login;
  const raw =
    stored.data.excerpt.length > 0 ? stored.data.excerpt : (stored.data.user.bio ?? "");
  const description =
    raw.replace(/\s+/g, " ").trim() || "Developer portfolio generated with PortfolioForge.";
  return { title: displayName, description };
}

export default async function Page() {
  const stored = await loadEmbeddedPortfolio();

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <PortfolioView data={stored.data} />
    </main>
  );
}
