"use client";

import type { PortfolioData } from "@/schemas/portfolio";

type Stats = PortfolioData["stats"];

const numberFormat = new Intl.NumberFormat("en-US");

interface StatCell {
  label: string;
  value: string;
}

/**
 * Four honest counters. `activity90d: null` (events wave failed, L2) renders
 * as explicit "unavailable" copy — never a blank cell (T16 empty states).
 */
export function StatsRow({ stats }: { stats: Stats }) {
  const cells: StatCell[] = [
    { label: "Stars", value: numberFormat.format(stats.totalStars) },
    { label: "Forks", value: numberFormat.format(stats.totalForks) },
    { label: "Followers", value: numberFormat.format(stats.followers) },
    {
      label: "Activity (90d, capped)",
      value:
        stats.activity90d === null || stats.activity90d === undefined
          ? "unavailable"
          : numberFormat.format(stats.activity90d),
    },
  ];

  return (
    <section aria-label="Repository stats" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cells.map((cell) => (
        <div
          key={cell.label}
          className="flex flex-col gap-1 rounded-(--radius) border border-border bg-surface p-4"
        >
          <span className="text-2xl font-semibold text-ink">{cell.value}</span>
          <span className="text-xs text-ink-muted">{cell.label}</span>
        </div>
      ))}
    </section>
  );
}
