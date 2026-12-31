"use client";

import type { Project } from "@/schemas/portfolio";

const numberFormat = new Intl.NumberFormat("en-US");

/**
 * One project card. Both hrefs (repo URL, live demo) originate from
 * zod-validated https fields (SEC-06) — the demo link renders only when
 * `isDemo` is true (no homepage anywhere → no fake demo buttons).
 */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="flex h-full flex-col gap-3 rounded-(--radius) border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <a
          href={project.htmlUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-ink hover:text-accent"
        >
          {project.name}
        </a>
        <span className="shrink-0 font-mono text-xs text-ink-muted">
          ★ {numberFormat.format(project.stars)} · {numberFormat.format(project.forks)} forks
        </span>
      </div>

      {project.description !== "" && (
        <p className="text-sm text-ink-muted">{project.description}</p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2">
        {project.primaryLanguage !== null && project.primaryLanguage !== undefined && (
          <span className="rounded-(--radius) bg-surface-2 px-2 py-1 font-mono text-xs text-ink">
            {project.primaryLanguage}
          </span>
        )}
        {project.topics.map((topic) => (
          <span
            key={topic}
            className="rounded-(--radius) border border-border px-2 py-1 font-mono text-xs text-ink-muted"
          >
            {topic}
          </span>
        ))}
        {project.isDemo && project.homepage !== null && project.homepage !== undefined && (
          <a
            href={project.homepage}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-(--radius) bg-accent px-3 py-1 text-xs font-medium text-accent-ink"
          >
            Live demo ↗
          </a>
        )}
      </div>
    </article>
  );
}
