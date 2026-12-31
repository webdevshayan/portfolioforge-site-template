"use client";

import type { PortfolioData } from "@/schemas/portfolio";

type RecentCommits = PortfolioData["recentCommits"];

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

/**
 * ≤ 5 sanitized one-line commit messages (SEC-05 pipeline already stripped
 * HTML/markdown/control chars and truncated to 140 — the component renders
 * them as plain text nodes, byte for byte).
 */
export function RecentCommits({ commits }: { commits: RecentCommits }) {
  return (
    <section aria-labelledby="commits-heading" className="flex flex-col gap-3">
      <h2 id="commits-heading" className="text-xl font-semibold text-ink">
        Recent commits
      </h2>
      {commits.length === 0 ? (
        <p className="text-ink-muted">No recent commits to show.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {commits.map((commit) => (
            <li
              key={commit.sha}
              className="flex flex-col gap-1 rounded-(--radius) border border-border bg-surface p-3"
            >
              <span className="text-sm text-ink">{commit.message}</span>
              <span className="font-mono text-xs text-ink-muted">
                {commit.repo} · {commit.sha.slice(0, 7)} · {dateFormat.format(new Date(commit.date))}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
