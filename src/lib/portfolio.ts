import { readFile } from "node:fs/promises";
import path from "node:path";

import { StoredProfileSchema, type StoredProfile } from "@/schemas/portfolio";

/**
 * Loads the embedded portfolio payload (template-authored file — not part
 * of the forge sync). Parse-on-read parity with the forge (SEC-09): a
 * malformed portfolio.json fails the build/render loudly instead of ever
 * rendering unvalidated data.
 */
export async function loadEmbeddedPortfolio(): Promise<StoredProfile> {
  const raw = await readFile(path.join(process.cwd(), "portfolio.json"), "utf8");
  return StoredProfileSchema.parse(JSON.parse(raw)) as StoredProfile;
}
