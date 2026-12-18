"use client";

import { Suspense, useState, type ChangeEvent, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { AuthShell, AuthUnderline } from "@/components/auth/AuthShell";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/AuthContext";
import { enrollInOrganization } from "@/lib/api/organizations";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { Link, useRouter } from "@/i18n/navigation";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const t = useTranslations("Auth.login");
  const tError = useTranslations("Errors");
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const joinCode = searchParams.get("join");
  const joinOrgName = searchParams.get("org");
  // Captured once at mount, not derived on every render: the query param is
  // one signal, but a same-tab redirect race (see the change-password page)
  // can land here without it, so sessionStorage is the reliable fallback.
  const [passwordChanged] = useState(() => {
    if (searchParams.get("passwordChanged")) return true;
    try {
      if (sessionStorage.getItem("dca:passwordChanged") === "1") {
        sessionStorage.removeItem("dca:passwordChanged");
        return true;
      }
    } catch {
      // ignore — storage may be unavailable
    }
    return false;
  });
  const registerHref = joinCode
    ? `/register?${new URLSearchParams({ join: joinCode, ...(joinOrgName ? { org: joinOrgName } : {}) }).toString()}`
    : "/register";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      if (joinCode) {
        try {
          await enrollInOrganization(joinCode);
          router.push("/dashboard?joined=1");
        } catch {
          router.push("/dashboard?joinError=1");
        }
      } else {
        router.push("/dashboard");
      }
    } catch (caught) {
      setError(
        isApiError(caught)
          ? describeApiError(caught)
          : tError("generic"),
      );
    } finally {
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
      {passwordChanged && (
        <p className="auth-notice auth-notice-success">{t("passwordChanged")}</p>
      )}

      {joinOrgName && (
        <p className="auth-notice auth-notice-info">
          {t.rich("joinNotice", {
            organization: joinOrgName,
            strong: (chunks) => (
              <strong>
                <bdi>{chunks}</bdi>
              </strong>
            ),
          })}
        </p>
      )}

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <div className="auth-field">
          <label htmlFor="email" className="auth-label">
            {t("email")}
          </label>
          <input
            id="email"
            type="email"
            dir="ltr"
            required
            autoComplete="email"
            value={email}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value)}
            className="auth-input"
          />
        </div>

        <div className="auth-field">
          <label htmlFor="password" className="auth-label">
            {t("password")}
          </label>
          <input
            id="password"
            type="password"
            dir="ltr"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value)}
            className="auth-input"
          />
        </div>

        {error && (
          <p role="alert" className="auth-notice auth-notice-error">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className="auth-submit">
          {submitting ? t("submitting") : t("submit")}
        </button>
      </form>

      <p className="auth-switch">
        {t("needAccount")} <Link href={registerHref}>{t("register")}</Link>
      </p>
    </AuthShell>
  );
}
