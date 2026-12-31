"use client";

import type { PortfolioData } from "@/schemas/portfolio";

type Links = PortfolioData["links"];

/**
 * Profile link row. Every href comes from the zod-validated https-only
 * `links` block (SEC-06); absent links simply do not render — no blanks,
 * no fake buttons.
 */
export function LinksRow({ links }: { links: Links }) {
  const entries: { label: string; href: string }[] = [
    { label: "GitHub", href: links.github },
    ...(links.blog !== null && links.blog !== undefined
      ? [{ label: "Blog", href: links.blog }]
      : []),
    ...(links.twitter !== null && links.twitter !== undefined
      ? [{ label: "Twitter", href: links.twitter }]
      : []),
    ...(links.company !== null && links.company !== undefined
      ? [{ label: "Company", href: links.company }]
      : []),
  ];

  return (
    <section aria-label="Profile links" className="flex flex-wrap gap-3">
      {entries.map((entry) => (
        <a
          key={entry.label}
          href={entry.href}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-(--radius) border border-border bg-surface px-4 py-2 text-sm text-ink hover:text-accent"
        >
          {entry.label} ↗
        </a>
      ))}
    </section>
  );
}
