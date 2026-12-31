"use client";

import type { PortfolioData } from "@/schemas/portfolio";

import { ProjectCard } from "./ProjectCard";

type Projects = PortfolioData["projects"];

/** Best-repos grid (≤ 8, T11 order). Empty state renders explicit copy. */
export function ProjectGrid({ projects }: { projects: Projects }) {
  return (
    <section aria-labelledby="projects-heading" className="flex flex-col gap-4">
      <h2 id="projects-heading" className="text-xl font-semibold text-ink">
        Projects
      </h2>
      {projects.length === 0 ? (
        <p className="text-ink-muted">No public repositories to show yet.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <li key={project.name}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
