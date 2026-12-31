"use client";

import type { PortfolioData } from "@/schemas/portfolio";

type Languages = PortfolioData["languages"];

/**
 * Top-8 aggregated languages (T12). The bar fill uses a percentage width —
 * a dimension, not a color: all colors stay token-based (ARCHITECTURE §8).
 */
export function LanguagesBar({ languages }: { languages: Languages }) {
  return (
    <section aria-labelledby="languages-heading" className="flex flex-col gap-3">
      <h2 id="languages-heading" className="text-xl font-semibold text-ink">
        Languages
      </h2>
      {languages.length === 0 ? (
        <p className="text-ink-muted">No language data available yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {languages.map((language) => (
            <li key={language.name} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-ink">{language.name}</span>
                <span className="font-mono text-xs text-ink-muted">{language.pct}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-(--radius) bg-surface-2">
                <div
                  className="h-full rounded-(--radius) bg-accent"
                  style={{ width: `${Math.max(0, Math.min(100, language.pct))}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
