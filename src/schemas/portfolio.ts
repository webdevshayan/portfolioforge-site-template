import { z } from "zod";

import {
  GITHUB_USERNAME_RE,
  REPO_SLUG_RE,
} from "@/schemas/github";

/**
 * Canonical portfolio payload — DATA_MODEL.md §3, verbatim contract.
 *
 * This is the ONE persisted shape (`profiles.config_json`, SEC-09):
 * parsed through `StoredProfileSchema` before every write and after every
 * read. Anything that fails parse is treated as a generation bug (503),
 * never rendered.
 *
 * Policy (DATA_MODEL §3 notes):
 *  - `schemaVersion` literal 1 — future shape changes add 2 + a reader
 *    migration; stored rows are never trusted across versions.
 *  - `.catch()` on low-stakes display fields = "degrade, don't fail" for
 *    semi-trusted GitHub payloads.
 *  - `.refine(isHttpsUrl)` implements the hrefs-are-https rule at the data
 *    boundary (SEC-06): components may trust the provenance of every `href`
 *    they render.
 */

/** Any https URL with a host. Non-https (and non-URL) input → invalid. */
export function isHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.host.length > 0;
  } catch {
    return false;
  }
}

/** https URL pointing at github.com (or a subdomain of it). */
export function isHttpsGithubUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      (parsed.host === "github.com" || parsed.host.endsWith(".github.com"))
    );
  } catch {
    return false;
  }
}

const httpsUrl = z.string().url().refine(isHttpsUrl, {
  message: "URL must be https",
});
const httpsGithubUrl = z.string().url().refine(isHttpsGithubUrl, {
  message: "URL must be an https github.com URL",
});

/** GitHub topics: lowercase slug form; hostile/odd values are filtered by the
 *  extract layer before they reach this schema. */
export const TOPIC_RE = /^[a-z0-9][a-z0-9-_.]{0,49}$/;

export const ProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(300).catch(""),
  htmlUrl: httpsGithubUrl,
  /** Live demo link; only https (SEC-06). null = no demo link is rendered. */
  homepage: httpsUrl.nullish(),
  topics: z.array(z.string().regex(TOPIC_RE)).max(8).catch([]),
  stars: z.number().int().nonnegative(),
  forks: z.number().int().nonnegative(),
  primaryLanguage: z.string().max(50).nullish(),
  pushedAt: z.string().datetime(),
  /** homepage !== null — drives the "Live demo" badge. */
  isDemo: z.boolean(),
});

export type Project = z.infer<typeof ProjectSchema>;

export const PortfolioDataSchema = z.object({
  user: z.object({
    login: z.string().regex(GITHUB_USERNAME_RE),
    name: z.string().max(100).nullish(),
    avatarUrl: httpsUrl,
    bio: z.string().max(300).nullish(),
    company: z.string().max(100).nullish(),
    location: z.string().max(100).nullish(),
    blog: httpsUrl.nullish(),
    twitterUsername: z.string().max(20).nullish(),
    htmlUrl: z.string().url(),
    followers: z.number().int().nonnegative(),
  }),
  stats: z.object({
    totalStars: z.number().int().nonnegative(),
    totalForks: z.number().int().nonnegative(),
    /** null = events wave failed (L2) — the section is omitted. */
    activity90d: z.number().int().nonnegative().nullish(),
    followers: z.number().int().nonnegative(),
  }),
  languages: z
    .array(z.object({ name: z.string().max(50), pct: z.number().min(0).max(100) }))
    .max(8),
  projects: z.array(ProjectSchema).max(8),
  recentCommits: z
    .array(
      z.object({
        repo: z.string().max(150),
        /** Sanitized single line, ≤ 140 chars (SEC-05). */
        message: z.string().max(140),
        sha: z.string().regex(/^[0-9a-f]{7,40}$/),
        date: z.string().datetime(),
      }),
    )
    .max(5),
  /** Readme → plain text, markdown/HTML stripped (SEC-05). */
  excerpt: z.string().max(280).catch(""),
  /** Validated https only (SEC-06) — these get rendered as hrefs. */
  links: z.object({
    github: httpsUrl,
    blog: httpsUrl.nullish(),
    twitter: httpsUrl.nullish(),
    company: httpsUrl.nullish(),
  }),
});

export type PortfolioData = z.infer<typeof PortfolioDataSchema>;

export const PrefsSchema = z.object({
  theme: z.enum(["clean", "midnight", "paper"]).default("clean"),
  pinnedOverrides: z.array(z.string().regex(REPO_SLUG_RE)).max(8).default([]),
});

export type Prefs = z.infer<typeof PrefsSchema>;

export const StoredProfileSchema = z.object({
  schemaVersion: z.literal(1),
  data: PortfolioDataSchema,
  prefs: PrefsSchema,
});

export type StoredProfile = z.infer<typeof StoredProfileSchema>;
