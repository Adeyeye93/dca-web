"use client";

import { Suspense, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Fraunces, Public_Sans } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import { enrollInOrganization } from "@/lib/api/organizations";
import { describeApiError, isApiError } from "@/lib/api/errors";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-display",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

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
    <div
      className={`${fraunces.variable} ${publicSans.variable} grid min-h-screen grid-cols-1 md:grid-cols-2`}
      style={{ fontFamily: "var(--font-body)", color: "#1E2A2C" }}
    >
      {/* Brand panel — hidden on small screens, shown alongside the form on larger ones */}
      <div
        className="relative hidden flex-col justify-between overflow-hidden px-12 py-14 md:flex"
        style={{ backgroundColor: "#14333A" }}
      >
        <Link href="/" className="flex items-center gap-2">
          <svg
            width="34"
            height="34"
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="20" cy="20" r="19" stroke="#F3EFE6" strokeWidth="1.5" />
            <path
              d="M8 20C8 20 14 12 20 20C26 28 32 20 32 20"
              stroke="#C0823F"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.15rem",
              fontWeight: 600,
              color: "#F3EFE6",
            }}
          >
            Diaspora Care Alliance
          </span>
        </Link>

        <div className="max-w-sm">
          <p
            style={{
              fontFamily: "var(--font-display)",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: "1.85rem",
              lineHeight: 1.3,
              color: "#F3EFE6",
            }}
          >
            Good to see you again.
          </p>
          <p
            className="mt-4 text-sm leading-relaxed"
            style={{ color: "#B9C4C2" }}
          >
            Sign in to reach your case updates, member benefits, and the
            community that&apos;s still looking out for home.
          </p>
        </div>

        {/* Journey motif — echoes the one on the marketing homepage */}
        <svg
          viewBox="0 0 320 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="w-full max-w-xs opacity-90"
        >
          <path
            d="M20 108 C 70 90, 110 40, 150 34 S 250 24, 300 30"
            stroke="#F3EFE6"
            strokeWidth="1.2"
            strokeDasharray="4 6"
            opacity="0.5"
          />
          <circle
            cx="20"
            cy="108"
            r="12"
            stroke="#C0823F"
            strokeWidth="1"
            opacity="0.5"
          />
          <circle cx="20" cy="108" r="4" fill="#C0823F" />
          <circle
            cx="300"
            cy="30"
            r="15"
            stroke="#C0823F"
            strokeWidth="1"
            opacity="0.5"
          />
          <circle cx="300" cy="30" r="6" fill="#C0823F" />
        </svg>
      </div>

      {/* Form panel */}
      <div
        className="flex flex-col justify-center px-6 py-14 sm:px-10"
        style={{ backgroundColor: "#F7F4EE" }}
      >
        <div className="mx-auto w-full max-w-sm">
          <Link href="/" className="mb-8 flex items-center gap-2 md:hidden">
            <svg
              width="30"
              height="30"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle
                cx="20"
                cy="20"
                r="19"
                stroke="#14333A"
                strokeWidth="1.5"
              />
              <path
                d="M8 20C8 20 14 12 20 20C26 28 32 20 32 20"
                stroke="#C0823F"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.05rem",
                fontWeight: 600,
                color: "#14333A",
              }}
            >
              Diaspora Care Alliance
            </span>
          </Link>

          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 600,
              color: "#14333A",
              fontSize: "1.75rem",
            }}
          >
            Sign in
          </h1>
          <p className="mt-2 text-sm" style={{ color: "#4D5A5C" }}>
            Welcome back — enter your details to continue.
          </p>

          {passwordChanged && (
            <p
              className="mt-4 rounded-[4px] border px-3 py-2 text-sm"
              style={{
                borderColor: "#C6DACB",
                backgroundColor: "#E8EFE9",
                color: "#3B6B4F",
              }}
            >
              Password changed. Please log in again.
            </p>
          )}

          {joinOrgName && (
            <p
              className="mt-4 rounded-[4px] border px-3 py-2 text-sm"
              style={{
                borderColor: "#E0D8C3",
                backgroundColor: "#EFE9DB",
                color: "#4D5A5C",
              }}
            >
              Signing in will also add you to <strong>{joinOrgName}</strong>.
            </p>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-8 flex flex-col gap-4"
            noValidate
          >
            <label
              htmlFor="email"
              className="flex flex-col gap-1.5 text-sm"
              style={{ color: "#1E2A2C" }}
            >
              <span className="font-medium">Email</span>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setEmail(event.target.value)
                }
                className="auth-input"
              />
            </label>

            <label
              htmlFor="password"
              className="flex flex-col gap-1.5 text-sm"
              style={{ color: "#1E2A2C" }}
            >
              <span className="font-medium">Password</span>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setPassword(event.target.value)
                }
                className="auth-input"
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-[4px] border px-3 py-2 text-sm"
                style={{
                  borderColor: "#E4B7AE",
                  backgroundColor: "#FBEEEC",
                  color: "#9A3B2E",
                }}
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="auth-submit mt-2"
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-sm" style={{ color: "#4D5A5C" }}>
            Need an account?{" "}
            <Link
              href={registerHref}
              className="font-medium underline underline-offset-2"
              style={{ color: "#A06A30" }}
            >
              Register
            </Link>
          </p>
        </div>
      </div>

      <style jsx global>{`
        .auth-input {
          border: 1px solid #e0d8c3;
          border-radius: 4px;
          padding: 0.65rem 0.85rem;
          font-size: 1rem;
          background: #ffffff;
          color: #1e2a2c;
          transition:
            border-color 150ms ease,
            box-shadow 150ms ease;
        }
        .auth-input:focus-visible {
          outline: none;
          border-color: #c0823f;
          box-shadow: 0 0 0 3px rgba(192, 130, 63, 0.25);
        }
        .auth-submit {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          padding: 0.75rem 1.25rem;
          font-weight: 600;
          font-size: 1rem;
          background: #c0823f;
          color: #0e262b;
          transition: background 150ms ease;
        }
        .auth-submit:hover:not(:disabled) {
          background: #a06a30;
        }
        .auth-submit:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .auth-submit:focus-visible {
          outline: 3px solid #14333a;
          outline-offset: 2px;
        }
      `}</style>
    </div>
  );
}
