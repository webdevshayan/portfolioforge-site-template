#!/usr/bin/env node
// Build-time data injection (BUILD_PLAN T27, ARCHITECTURE §9):
//   - if portfolio.json is already committed, this script is a NO-OP
//     (the committed file always wins — the user may have edited it);
//   - else if PORTFOLIO_DATA_URL is set, fetch the payload, validate it
//     against the SAME canonical zod schema the forge persists with
//     (src/lib/portfolio-schema.mjs is generated from the forge sources by
//     scripts/sync-template.mjs), and write portfolio.json;
//   - else fail the build with an actionable message.
//
// This template performs ZERO GitHub API calls — no token, no rate limits,
// no duplicated extraction logic. The data URL is a public, unguessable
// feed; https is enforced (plain http is allowed only for loopback hosts
// so local development can run against a fixture server). Error messages
// never echo response bodies (SEC-08 parity with the forge gateway).
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { StoredProfileSchema } from "../src/lib/portfolio-schema.mjs";

const DATA_FILE = path.resolve(process.cwd(), "portfolio.json");
const ENV_VAR = "PORTFOLIO_DATA_URL";
const FETCH_TIMEOUT_MS = 10_000;
const MAX_RESPONSE_BYTES = 2 * 1024 * 1024; // parity with the forge gateway cap

function fail(message) {
  console.error(`fetch-data: ${message}`);
  process.exit(1);
}

async function fileExists(file) {
  try {
    await readFile(file, "utf8");
    return true;
  } catch {
    return false;
  }
}

function assertFetchableUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    fail(`${ENV_VAR} is not a valid URL.`);
  }
  const isLoopbackHttp =
    parsed.protocol === "http:" &&
    ["localhost", "127.0.0.1", "[::1]", "::1"].includes(parsed.hostname);
  if (parsed.protocol !== "https:" && !isLoopbackHttp) {
    fail(`${ENV_VAR} must be an https URL (http is allowed only for loopback hosts).`);
  }
  return parsed;
}

async function main() {
  // 1 — committed file wins, no-op (ARCHITECTURE §9 fallback narrative)
  if (await fileExists(DATA_FILE)) {
    console.log("fetch-data: portfolio.json is committed — leaving it untouched.");
    return;
  }

  // 2 — no committed file and no env var: actionable failure
  const rawUrl = process.env[ENV_VAR];
  if (rawUrl === undefined || rawUrl.trim() === "") {
    console.error(
      `fetch-data: no portfolio.json committed and ${ENV_VAR} is not set.`,
    );
    console.error(
      "  Set PORTFOLIO_DATA_URL to the portfolio data URL shown in the PortfolioForge deploy bar,",
    );
    console.error(
      "  or download portfolio.json from /api/portfolio/{id} and commit it (see README).",
    );
    process.exit(1);
  }

  // 3 — fetch (https-only outside loopback; bounded size and timeout)
  const url = assertFetchableUrl(rawUrl);
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  } catch (error) {
    fail(
      `could not reach the portfolio data URL (${error.name === "TimeoutError" ? "timed out" : "network error"}) — check the URL and retry.`,
    );
  }
  if (!response.ok) {
    fail(`the portfolio data URL responded with status ${response.status} — check the URL.`);
  }

  const raw = await response.text();
  if (Buffer.byteLength(raw, "utf8") > MAX_RESPONSE_BYTES) {
    fail("the portfolio data payload exceeds the 2 MB size cap — refusing to write.");
  }

  // 4 — validate against the canonical schema BEFORE writing (SEC-09 parity)
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    fail("the portfolio data URL did not return JSON — refusing to write.");
  }
  const parsed = StoredProfileSchema.safeParse(payload);
  if (!parsed.success) {
    fail(
      "the portfolio data payload does not match the canonical portfolio schema — refusing to write. " +
        "Regenerate the portfolio on PortfolioForge and use its data URL.",
    );
  }

  // 5 — write
  await writeFile(DATA_FILE, `${JSON.stringify(parsed.data, null, 2)}\n`, "utf8");
  console.log("fetch-data: portfolio.json written.");
}

main().catch(() => fail("unexpected failure — see the build logs."));
