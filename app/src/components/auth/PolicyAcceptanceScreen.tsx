"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { AuthShell, AuthUnderline } from "@/components/auth/AuthShell";
import { PolicyConsent, policyErrorFrom, useLegalVersions } from "@/components/auth/PolicyConsent";
import { useAuth } from "@/context/AuthContext";
import { acceptPolicies } from "@/lib/api/accounts";
import { describeApiError, isApiError } from "@/lib/api/errors";

/**
 * Shown in place of the signed-in area while /accounts/me/ says
 * policy_acceptance_required: a member a sponsor created, signing in for
 * the first time, or anyone after the Terms or Privacy Policy change.
 * Accepting lets them through to the page they asked for; the only other
 * way out is logging out.
 */
export function PolicyAcceptanceScreen() {
  const t = useTranslations("Auth.acceptPolicies");
  const tPolicies = useTranslations("Auth.policies");
  const tError = useTranslations("Errors");
  const { user, updateUser, logout } = useAuth();
  const { policies, failed, reload } = useLegalVersions();
  const [agreed, setAgreed] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConsentError(null);
    setFormError(null);
    if (!policies) {
      if (!failed) setConsentError(tPolicies("required"));
      return;
    }
    if (!agreed) {
      setConsentError(tPolicies("required"));
      return;
    }
    setSubmitting(true);
    try {
      await acceptPolicies(policies);
      // The signed-in layout swaps this screen for the app.
      if (user) updateUser({ ...user, policy_acceptance_required: false });
    } catch (caught) {
      const policyError = isApiError(caught) && caught.kind === "field" ? policyErrorFrom(caught.errors) : null;
      if (policyError) {
        // The documents changed while this screen was open.
        setConsentError(policyError);
        setAgreed(false);
        reload();
      } else {
        setFormError(isApiError(caught) ? describeApiError(caught) : tError("generic"));
      }
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow={t("eyebrow")}
      title={t("title")}
      subtitle={t("subtitle")}
      asideHeading={t.rich("asideHeading", { underline: (chunks) => <AuthUnderline>{chunks}</AuthUnderline> })}
      asideText={t("asideText")}
    >
      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <PolicyConsent
          policies={policies}
          failed={failed}
          onRetry={reload}
          checked={agreed}
          onCheckedChange={(checked) => {
            setAgreed(checked);
            if (checked) setConsentError(null);
          }}
          error={consentError}
        />

        {formError && (
          <p role="alert" className="auth-notice auth-notice-error">
            {formError}
          </p>
        )}

        <button type="submit" disabled={submitting} className="auth-submit">
          {submitting ? t("submitting") : t("submit")}
        </button>
      </form>

      <p className="auth-switch">
        {t("notNow")}{" "}
        <button type="button" className="auth-text-button" onClick={() => void logout()}>
          {t("logOut")}
        </button>
      </p>
    </AuthShell>
  );
}
