import { z } from "zod";

/**
 * Defensive zod schemas for GitHub REST v3 payloads (BUILD_PLAN T06).
 *
 * Policy:
 *  - Unknown fields are DROPPED (zod's default object behavior) — no
 *    `.passthrough()` anywhere. Nothing unvalidated can flow downstream.
 *  - Display fields are nullable with sensible defaults (`.catch`), so a
 *    hostile/odd payload degrades instead of crashing the pipeline.
 *  - Numeric counters accept string numbers (z.coerce) — defensive against
 *    payload drift; non-coercible values fall back to 0.
 *  - Sanitization of *content* (HTML/markdown stripping) happens in the
 *    extract layer (SEC-05); these schemas only normalize shapes.
 */

/** SEC-07 single source of truth — exported byte-exact (parity-tested). */
export const GITHUB_USERNAME_RE_SOURCE =
  "^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$";
export const GITHUB_USERNAME_RE = new RegExp(GITHUB_USERNAME_RE_SOURCE);

/** Repo names/slugs: GitHub allows alphanumerics plus . _ - (SEC-02).
 *  NOTE: this pattern admits "." and ".." — the gateway rejects those
 *  segments explicitly before building any request path. */
export const REPO_SLUG_RE_SOURCE = "^[a-zA-Z0-9._-]{1,100}$";
export const REPO_SLUG_RE = new RegExp(REPO_SLUG_RE_SOURCE);

const coercedCount = z.coerce.number().int().nonnegative().catch(0);

export const GitHubUserSchema = z.object({
  login: z.string().regex(GITHUB_USERNAME_RE),
  id: coercedCount,
  name: z.string().max(100).nullable().catch(null),
  avatar_url: z.string().min(1).max(2000).catch(""),
  bio: z.string().max(300).nullable().catch(null),
  company: z.string().max(100).nullable().catch(null),
  location: z.string().max(100).nullable().catch(null),
  blog: z.string().max(2000).nullable().catch(null),
  twitter_username: z.string().max(20).nullable().catch(null),
  html_url: z.string().min(1).max(2000).catch(""),
  followers: coercedCount,
  created_at: z.string().max(100).catch(""),
  public_repos: coercedCount.catch(0),
});

export type GitHubUser = z.infer<typeof GitHubUserSchema>;

const GitHubRepoOwnerSchema = z.object({
  login: z.string().min(1),
});

export const GitHubRepoSchema = z.object({
  id: coercedCount,
  name: z.string().min(1).max(100),
  full_name: z.string().max(200).catch(""),
  owner: GitHubRepoOwnerSchema,
  description: z.string().max(300).nullable().catch(null),
  // Malformed fork/archived flags conservatively mark the repo as a fork so
  // selection (T11) skips it rather than promoting unknown data.
  fork: z.boolean().catch(true),
  archived: z.boolean().catch(true),
  html_url: z.string().max(2000).catch(""),
  homepage: z.string().max(2000).nullable().catch(null),
  stargazers_count: coercedCount,
  forks_count: coercedCount,
  open_issues_count: coercedCount.catch(0),
  language: z.string().max(50).nullable().catch(null),
  topics: z.array(z.string().max(50)).max(20).catch([]),
  pushed_at: z.string().max(100).catch(""),
  created_at: z.string().max(100).catch(""),
  default_branch: z.string().max(100).catch("main"),
});

export type GitHubRepo = z.infer<typeof GitHubRepoSchema>;

export const GitHubRepoListSchema = z.array(GitHubRepoSchema);

const commitItemSchema = z.object({
  sha: z.string().regex(/^[0-9a-f]{7,40}$/i),
  message: z.string().max(2000).catch(""),
});

export const PushEventSchema = z.object({
  id: z.string().min(1),
  type: z.literal("PushEvent"),
  actor: z.object({ login: z.string().min(1) }),
  repo: z.object({
    id: coercedCount,
    name: z.string().min(1).max(200), // "owner/repo"
  }),
  payload: z.object({
    ref: z.string().max(300).nullable().catch(null),
    size: coercedCount,
    commits: z.array(commitItemSchema).max(100).catch([]),
  }),
  created_at: z.string().min(1).max(100),
  public: z.boolean().catch(true),
});

export type GitHubPushEvent = z.infer<typeof PushEventSchema>;

export const GitHubEventListSchema = z.array(
  z.object({ type: z.string() }).passthrough(),
);

/**
 * Push events are the only event type the pipeline recognizes (ARCHITECTURE
 * §5). Non-push events and malformed pushes are filtered out — never crash.
 */
export function parsePushEvents(events: readonly unknown[]): GitHubPushEvent[] {
  const out: GitHubPushEvent[] = [];
  for (const event of events) {
    const probe = z.object({ type: z.string() }).safeParse(event);
    if (!probe.success || probe.data.type !== "PushEvent") continue;
    const parsed = PushEventSchema.safeParse(event);
    if (parsed.success) out.push(parsed.data);
  }
  return out;
}

/** Readme response in JSON mode (no Accept: raw) — base64 content envelope. */
export const GitHubReadmeSchema = z.object({
  name: z.string().catch("README.md"),
  path: z.string().catch(""),
  sha: z.string().catch(""),
  size: coercedCount,
  type: z.string().catch("file"),
  content: z.string().catch(""),
  encoding: z.string().catch("base64"),
  html_url: z.string().max(2000).catch(""),
});

export type GitHubReadme = z.infer<typeof GitHubReadmeSchema>;

/** Readme in raw mode (`Accept: application/vnd.github.raw+json`) — the body
 *  is the markdown text itself; the gateway size-caps it (1 MB, SEC-03). */
export const GitHubReadmeRawSchema = z.string();

/** Base64 → UTF-8 via web APIs only (no Buffer — keeps this module
 *  importable from any bundle). */
export function decodeReadmeContent(readme: GitHubReadme): string {
  try {
    const bytes = Uint8Array.from(atob(readme.content), (c) =>
      c.charCodeAt(0),
    );
    return new TextDecoder().decode(bytes);
  } catch {
    return "";
  }
}
