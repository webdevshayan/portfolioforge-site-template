"use client";

import type { PortfolioData } from "@/schemas/portfolio";

import { Hero } from "./Hero";
import { StatsRow } from "./StatsRow";
import { LanguagesBar } from "./LanguagesBar";
import { ProjectGrid } from "./ProjectGrid";
import { RecentCommits } from "./RecentCommits";
import { AboutSection } from "./AboutSection";
import { LinksRow } from "./LinksRow";

/**
 * The ONLY renderer of portfolio content (ARCHITECTURE §3) — a client
 * component tree with zero data fetching: everything arrives via the
 * `data` prop (server-loaded). Styling is token-only (§8): no color
 * literals, so the same tree re-skins instantly under any theme.
 *
 * All GitHub-sourced strings are rendered as React text nodes (I3);
 * every external link comes from a zod-validated https field (SEC-06)
 * and carries target="_blank" rel="noopener noreferrer".
 */
export function PortfolioView({ data }: { data: PortfolioData }) {
  return (
    <div className="flex flex-col gap-10">
      <Hero user={data.user} githubUrl={data.links.github} />
      <StatsRow stats={data.stats} />
      <LanguagesBar languages={data.languages} />
      <ProjectGrid projects={data.projects} />
      <RecentCommits commits={data.recentCommits} />
      <AboutSection excerpt={data.excerpt} />
      <LinksRow links={data.links} />
    </div>
  );
}
