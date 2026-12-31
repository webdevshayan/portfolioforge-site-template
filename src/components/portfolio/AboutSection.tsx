"use client";

/**
 * Readme excerpt as plain-text paragraphs (T14 sanitizer produced inert
 * text; it is rendered as text nodes — never as HTML, invariant I3).
 */
export function AboutSection({ excerpt }: { excerpt: string }) {
  // Sentence-boundary split gives short, readable paragraphs.
  const paragraphs = excerpt
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .slice(0, 3);

  return (
    <section aria-labelledby="about-heading" className="flex flex-col gap-3">
      <h2 id="about-heading" className="text-xl font-semibold text-ink">
        About
      </h2>
      {paragraphs.length === 0 ? (
        <p className="text-ink-muted">No readme summary available.</p>
      ) : (
        paragraphs.map((paragraph, index) => (
          <p key={index} className="max-w-prose text-ink">
            {paragraph}
          </p>
        ))
      )}
    </section>
  );
}
