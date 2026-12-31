"use client";

import type { PortfolioData } from "@/schemas/portfolio";

type User = PortfolioData["user"];

/**
 * Identity header: avatar (linked to the validated https profile URL),
 * display name, bio, location/company. Single h1 of the preview page.
 */
export function Hero({ user, githubUrl }: { user: User; githubUrl: string }) {
  const displayName = user.name ?? user.login;
  const meta: string[] = [];
  if (user.location !== null && user.location !== undefined) meta.push(user.location);
  if (user.company !== null && user.company !== undefined) meta.push(user.company);

  return (
    <section aria-labelledby="portfolio-hero-name" className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <a href={githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`${displayName} on GitHub`}>
          {/* Plain img: the avatar is user-sourced data (arbitrary host), so
              the next/image optimizer allowlist does not apply here. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={user.avatarUrl}
            alt={`${displayName} avatar`}
            width={80}
            height={80}
            className="rounded-(--radius) border border-border"
          />
        </a>
        <div className="flex flex-col gap-1">
          <h1 id="portfolio-hero-name" className="text-3xl font-bold text-ink">
            {displayName}
          </h1>
          <p className="font-mono text-sm text-ink-muted">@{user.login}</p>
        </div>
      </div>

      {user.bio !== null && user.bio !== undefined && user.bio.length > 0 && (
        <p className="max-w-prose text-ink">{user.bio}</p>
      )}

      {meta.length > 0 && <p className="text-sm text-ink-muted">{meta.join(" · ")}</p>}
    </section>
  );
}
