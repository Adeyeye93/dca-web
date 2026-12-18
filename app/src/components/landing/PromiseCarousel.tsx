"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { DcaMark } from "@/components/DcaMark";

/**
 * DCA's own words, from its mission copy. This slot held customer
 * testimonials in the source design. Until real member stories (with
 * consent) exist, it shows what DCA commits to, clearly attributed to DCA.
 */
const STATEMENTS = ["mission", "belief", "work"] as const;

export function PromiseCarousel() {
  const t = useTranslations("Landing.promise");
  const [index, setIndex] = useState(0);
  const current = STATEMENTS[index];
  const next = STATEMENTS[(index + 1) % STATEMENTS.length];
  const last = STATEMENTS.length - 1;

  return (
    <div className="lp-container lp-promise">
      <div className="lp-promise-copy">
        <p className="lp-eyebrow lp-eyebrow-upper">{t("eyebrow")}</p>
        <h2 id="promise-heading" className="lp-h2">
          {t.rich("title", { br: () => <br /> })}
        </h2>
        <div className="lp-dots" role="group" aria-label={t("choose")}>
          {STATEMENTS.map((statement, dotIndex) => (
            <button
              key={statement}
              type="button"
              className="lp-dot"
              aria-label={t(`statements.${statement}.label`)}
              aria-pressed={dotIndex === index}
              onClick={() => setIndex(dotIndex)}
            />
          ))}
        </div>
      </div>

      <div className="lp-promise-stage">
        {/* The next statement peeks out from behind, as in the design. */}
        <div className="lp-promise-back" aria-hidden="true">
          <p className="lp-promise-back-quote">{t("quoted", { quote: t(`statements.${next}.quote`) })}</p>
          <p className="lp-promise-name">{t("organization")}</p>
          <p className="lp-promise-role">{t(`statements.${next}.label`)}</p>
        </div>

        <figure className="lp-promise-front" aria-live="polite">
          <span className="lp-promise-avatar" aria-hidden="true">
            <DcaMark size={40} />
          </span>
          <blockquote className="lp-promise-quote">
            <p>{t("quoted", { quote: t(`statements.${current}.quote`) })}</p>
          </blockquote>
          <figcaption>
            <span className="lp-promise-name">{t("organization")}</span>
            <span className="lp-promise-role">{t(`statements.${current}.label`)}</span>
          </figcaption>
        </figure>

        <div className="lp-promise-arrows">
          <button
            type="button"
            className="lp-arrow"
            aria-label={t("previous")}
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
            aria-label={t("next")}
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
