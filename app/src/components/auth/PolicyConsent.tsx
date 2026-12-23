"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { fetchLegalVersions, type LegalVersions } from "@/lib/api/accounts";
import type { ApiFieldErrors } from "@/lib/api/errors";

/**
 * The current Terms and Privacy Policy from the backend: the versions to
 * accept, and a link to each document. `reload` fetches them again, for
 * when the backend says the ones shown are out of date.
 */
export function useLegalVersions() {
  const [policies, setPolicies] = useState<LegalVersions | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchLegalVersions().then(
      (loaded) => {
        if (!cancelled) setPolicies(loaded);
      },
      () => {
        if (!cancelled) setFailed(true);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setPolicies(null);
    setFailed(false);
    setAttempt((count) => count + 1);
  }, []);

  return { policies, failed, reload };
}

/**
 * The backend's message when an acceptance is missing or out of date: the
 * documents changed after the form loaded, so the person has to look again.
 */
export function policyErrorFrom(fieldErrors: ApiFieldErrors): string | null {
  return fieldErrors.accepted_terms_version?.[0] ?? fieldErrors.accepted_privacy_version?.[0] ?? null;
}

interface PolicyConsentProps {
  /** Null while loading. The checkbox stays disabled until the versions arrive. */
  policies: LegalVersions | null;
  failed: boolean;
  onRetry: () => void;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  error?: string | null;
}

/**
 * "I have read and agree to the Terms of Service and the Privacy Policy",
 * linking to the exact versions being accepted. In the login and register
 * pages' style (auth.css).
 */
export function PolicyConsent({ policies, failed, onRetry, checked, onCheckedChange, error }: PolicyConsentProps) {
  const t = useTranslations("Auth.policies");
  const tCommon = useTranslations("Common");

  if (failed) {
    return (
      <div role="alert" className="auth-notice auth-notice-error auth-consent-failed">
        <span>{t("loadFailed")}</span>
        <button type="button" className="auth-text-button" onClick={onRetry}>
          {t("retry")}
        </button>
      </div>
    );
  }

  // Until the links arrive, the document names are plain text.
  const documentLink = (href: string | undefined) =>
    function DocumentLink(chunks: ReactNode) {
      if (!href) return chunks;
      return (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {chunks}
          <span className="sr-only"> {tCommon("opensInNewTab")}</span>
        </a>
      );
    };

  return (
    <div className="auth-field">
      <div className="auth-consent">
        <input
          id="policy-consent"
          type="checkbox"
          className="auth-checkbox"
          checked={checked}
          disabled={!policies}
          onChange={(event) => onCheckedChange(event.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "policy-consent-message" : undefined}
        />
        <label htmlFor="policy-consent">
          {t.rich("consent", {
            terms: documentLink(policies?.terms_url),
            privacy: documentLink(policies?.privacy_url),
          })}
        </label>
      </div>
      {error && (
        <span id="policy-consent-message" className="auth-field-error">
          {error}
        </span>
      )}
    </div>
  );
}
