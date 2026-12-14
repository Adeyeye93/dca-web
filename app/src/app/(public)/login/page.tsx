"use client";

import { Suspense, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AuthShell, AuthUnderline } from "@/components/auth/AuthShell";
import { useAuth } from "@/context/AuthContext";
import { enrollInOrganization } from "@/lib/api/organizations";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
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
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in"
      subtitle="Enter your details to continue."
      asideHeading={
        <>
          Good to see you <AuthUnderline>again.</AuthUnderline>
        </>
      }
      asideText="Sign in to reach your case updates, member benefits, and the community that's still looking out for home."
    >
      {passwordChanged && (
        <p className="auth-notice auth-notice-success">Password changed. Please log in again.</p>
      )}

      {joinOrgName && (
        <p className="auth-notice auth-notice-info">
          Signing in will also add you to <strong>{joinOrgName}</strong>.
        </p>
      )}

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        <div className="auth-field">
          <label htmlFor="email" className="auth-label">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value)}
            className="auth-input"
          />
        </div>

        <div className="auth-field">
          <label htmlFor="password" className="auth-label">
            Password
          </label>
          <input
            id="password"
            type="password"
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
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="auth-switch">
        Need an account? <Link href={registerHref}>Register</Link>
      </p>
    </AuthShell>
  );
}
