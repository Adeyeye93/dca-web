"use client";

import { useState } from "react";
import { DcaMark } from "@/components/DcaMark";

/**
 * DCA's own words, from its mission copy. This slot held customer
 * testimonials in the source design. Until real member stories (with
 * consent) exist, it shows what DCA commits to, clearly attributed to DCA.
 */
const STATEMENTS = [
  {
    quote: "Migration changes where we live. It doesn’t change who we’re responsible to.",
    label: "Our mission",
  },
  {
    quote:
      "The people and places that shaped us don’t stop needing us when we cross a border.",
    label: "What we believe",
  },
  {
    quote:
      "However far the distance, we keep the thread between members and home intact, with real people and organizations on both ends.",
    label: "How we work",
  },
];

export function PromiseCarousel() {
  const [index, setIndex] = useState(0);
  const current = STATEMENTS[index];
  const next = STATEMENTS[(index + 1) % STATEMENTS.length];
  const last = STATEMENTS.length - 1;

  return (
    <div className="lp-container lp-promise">
      <div className="lp-promise-copy">
        <p className="lp-eyebrow lp-eyebrow-upper">Why we exist</p>
        <h2 id="promise-heading" className="lp-h2">
          Our promise
          <br />
          to members.
        </h2>
        <div className="lp-dots" role="group" aria-label="Choose a statement">
          {STATEMENTS.map((statement, dotIndex) => (
            <button
              key={statement.label}
              type="button"
              className="lp-dot"
              aria-label={statement.label}
              aria-pressed={dotIndex === index}
              onClick={() => setIndex(dotIndex)}
            />
          ))}
        </div>
      </div>

      <div className="lp-promise-stage">
        {/* The next statement peeks out from behind, as in the design. */}
        <div className="lp-promise-back" aria-hidden="true">
          <p className="lp-promise-back-quote">&ldquo;{next.quote}&rdquo;</p>
          <p className="lp-promise-name">Diaspora Care Alliance</p>
          <p className="lp-promise-role">{next.label}</p>
        </div>

        <figure className="lp-promise-front" aria-live="polite">
          <span className="lp-promise-avatar" aria-hidden="true">
            <DcaMark size={40} />
          </span>
          <blockquote className="lp-promise-quote">
            <p>&ldquo;{current.quote}&rdquo;</p>
          </blockquote>
          <figcaption>
            <span className="lp-promise-name">Diaspora Care Alliance</span>
            <span className="lp-promise-role">{current.label}</span>
          </figcaption>
        </figure>

        <div className="lp-promise-arrows">
          <button
            type="button"
            className="lp-arrow"
            aria-label="Previous statement"
            disabled={index === 0}
            onClick={() => setIndex((value) => Math.max(0, value - 1))}
          >
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true">
              <path d="M1 8.4L8 1.4L15 8.4" strokeWidth="2" strokeLinecap="round" stroke="currentColor" />
            </svg>
          </button>
          <button
            type="button"
            className="lp-arrow"
            aria-label="Next statement"
            disabled={index === last}
            onClick={() => setIndex((value) => Math.min(last, value + 1))}
          >
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true">
              <path d="M1 1.6L8 8.6L15 1.6" strokeWidth="2" strokeLinecap="round" stroke="currentColor" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
