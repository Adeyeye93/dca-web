"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fraunces, Public_Sans } from "next/font/google";
import { useAuth } from "@/context/AuthContext";
import {
  getAffiliatePreview,
  enrollInOrganization,
  formatOrganizationType,
  type OrganizationPreview,
} from "@/lib/api/organizations";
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

type PageState =
  | { kind: "loading" }
  | { kind: "invalid" }
  | { kind: "not_approved" }
  | { kind: "error"; message: string }
  | { kind: "preview"; organization: OrganizationPreview }
  | { kind: "enrolling" }
  | { kind: "enroll_failed"; message: string };

export default function JoinPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const { status: authStatus } = useAuth();
  const router = useRouter();
  const [state, setState] = useState<PageState>({ kind: "loading" });

  useEffect(() => {
    if (authStatus === "loading") return;

    let cancelled = false;

    async function run() {
      if (authStatus === "authenticated") {
        setState({ kind: "enrolling" });
        try {
          await enrollInOrganization(code);
          if (!cancelled) {
            router.replace("/dashboard?joined=1");
          }
        } catch (caught) {
          if (!cancelled) {
            setState({
              kind: "enroll_failed",
              message: isApiError(caught)
                ? describeApiError(caught)
                : "Something went wrong. Please try again.",
            });
          }
        }
        return;
      }

      const result = await getAffiliatePreview(code);
      if (cancelled) return;

      if (result.kind === "found") {
        setState({ kind: "preview", organization: result.organization });
      } else if (result.kind === "not_found") {
        setState({ kind: "invalid" });
      } else if (result.kind === "not_approved") {
        setState({ kind: "not_approved" });
      } else {
        setState({ kind: "error", message: describeApiError(result.error) });
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [authStatus, code, router]);

  const joinParams =
    state.kind === "preview"
      ? new URLSearchParams({ join: code, org: state.organization.name }).toString()
      : "";

  return (
    <div
      className={`${fraunces.variable} ${publicSans.variable} flex min-h-screen flex-col items-center justify-center px-6 py-14`}
      style={{ fontFamily: "var(--font-body)", backgroundColor: "#F7F4EE" }}
    >
      <Link href="/" className="mb-8 flex items-center gap-2">
        <svg
          width="30"
          height="30"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="20" cy="20" r="17" stroke="#14333A" strokeWidth="1.5" />
          <ellipse
            cx="20"
            cy="20"
            rx="7.5"
            ry="17"
            stroke="#14333A"
            strokeWidth="1.1"
            opacity="0.6"
          />
          <line
            x1="3"
            y1="20"
            x2="37"
            y2="20"
            stroke="#14333A"
            strokeWidth="1.1"
            opacity="0.6"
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

      <div
        className="w-full max-w-sm rounded-[8px] border px-7 py-8 text-center"
        style={{ borderColor: "#E0D8C3", backgroundColor: "#FFFFFF" }}
      >
        {(state.kind === "loading" || state.kind === "enrolling") && (
          <p className="text-sm" style={{ color: "#4D5A5C" }}>
            {state.kind === "enrolling"
              ? "Joining the organization…"
              : "Checking your invite…"}
          </p>
        )}

        {state.kind === "invalid" && (
          <>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                color: "#14333A",
                fontSize: "1.4rem",
              }}
            >
              This invite isn&apos;t valid
            </h1>
            <p className="mt-2 text-sm" style={{ color: "#4D5A5C" }}>
              That link doesn&apos;t match an organization on DCA. Double-check the
              QR code or link and try again.
            </p>
          </>
        )}

        {state.kind === "not_approved" && (
          <>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                color: "#14333A",
                fontSize: "1.4rem",
              }}
            >
              This organization is still being reviewed
            </h1>
            <p className="mt-2 text-sm" style={{ color: "#4D5A5C" }}>
              It isn&apos;t accepting members through DCA just yet. Check back
              soon, or contact the organization directly.
            </p>
          </>
        )}

        {state.kind === "error" && (
          <>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                color: "#14333A",
                fontSize: "1.4rem",
              }}
            >
              Something went wrong
            </h1>
            <p className="mt-2 text-sm" style={{ color: "#4D5A5C" }}>
              {state.message}
            </p>
          </>
        )}

        {state.kind === "enroll_failed" && (
          <>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                color: "#14333A",
                fontSize: "1.4rem",
              }}
            >
              We couldn&apos;t complete that
            </h1>
            <p className="mt-2 text-sm" style={{ color: "#4D5A5C" }}>
              {state.message}
            </p>
            <Link
              href="/dashboard"
              className="mt-5 inline-flex items-center justify-center rounded-[4px] px-4 py-2 text-sm font-semibold"
              style={{ backgroundColor: "#C0823F", color: "#0E262B" }}
            >
              Go to your dashboard
            </Link>
          </>
        )}

        {state.kind === "preview" && (
          <>
            <p
              className="text-xs font-semibold uppercase tracking-wide"
              style={{ color: "#A06A30" }}
            >
              You&apos;re invited to join
            </p>
            <h1
              className="mt-1"
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 600,
                color: "#14333A",
                fontSize: "1.5rem",
              }}
            >
              {state.organization.name}
            </h1>
            <p className="mt-1 text-sm" style={{ color: "#4D5A5C" }}>
              {formatOrganizationType(state.organization.org_type)}
            </p>
            {state.organization.description && (
              <p className="mt-3 text-sm" style={{ color: "#1E2A2C" }}>
                {state.organization.description}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3">
              <Link
                href={`/register?${joinParams}`}
                className="inline-flex items-center justify-center rounded-[4px] px-4 py-2.5 text-sm font-semibold"
                style={{ backgroundColor: "#C0823F", color: "#0E262B" }}
              >
                Register and join
              </Link>
              <Link
                href={`/login?${joinParams}`}
                className="inline-flex items-center justify-center rounded-[4px] border px-4 py-2.5 text-sm font-semibold"
                style={{ borderColor: "#14333A", color: "#14333A" }}
              >
                Log in and join
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
