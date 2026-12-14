"use client";

import { use, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell, AuthUnderline } from "@/components/auth/AuthShell";
import { useAuth } from "@/context/AuthContext";
import {
  getAffiliatePreview,
  enrollInOrganization,
  formatOrganizationType,
  type OrganizationPreview,
} from "@/lib/api/organizations";
import { describeApiError, isApiError } from "@/lib/api/errors";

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

  const view = describeState(state, joinParams);

  return (
    <AuthShell
      eyebrow={view.eyebrow}
      title={view.title}
      subtitle={view.subtitle}
      asideHeading={
        <>
          Wherever life takes you, your community comes <AuthUnderline>too.</AuthUnderline>
        </>
      }
      asideText="Joining through an organization you belong to brings you into DCA's wider network of support, wherever you live."
    >
      {view.body}
    </AuthShell>
  );
}

interface StateView {
  eyebrow: string;
  title: string;
  subtitle: ReactNode;
  body?: ReactNode;
}

function describeState(state: PageState, joinParams: string): StateView {
  switch (state.kind) {
    case "loading":
      return { eyebrow: "Invitation", title: "Checking your invite\u2026", subtitle: "This only takes a moment." };
    case "enrolling":
      return { eyebrow: "Invitation", title: "Joining the organization\u2026", subtitle: "This only takes a moment." };
    case "invalid":
      return {
        eyebrow: "Invitation",
        title: "This invite isn\u2019t valid",
        subtitle:
          "That link doesn\u2019t match an organization on DCA. Double-check the QR code or link and try again.",
      };
    case "not_approved":
      return {
        eyebrow: "Invitation",
        title: "This organization is still being reviewed",
        subtitle:
          "It isn\u2019t accepting members through DCA just yet. Check back soon, or contact the organization directly.",
      };
    case "error":
      return { eyebrow: "Invitation", title: "Something went wrong", subtitle: state.message };
    case "enroll_failed":
      return {
        eyebrow: "Invitation",
        title: "We couldn\u2019t complete that",
        subtitle: state.message,
        body: (
          <div className="auth-actions">
            <Link href="/dashboard" className="auth-submit">
              Go to your dashboard
            </Link>
          </div>
        ),
      };
    case "preview":
      return {
        eyebrow: "You\u2019re invited to join",
        title: state.organization.name,
        subtitle: formatOrganizationType(state.organization.org_type),
        body: (
          <>
            {state.organization.description && <p className="auth-body">{state.organization.description}</p>}
            <div className="auth-actions">
              <Link href={`/register?${joinParams}`} className="auth-submit">
                Register and join
              </Link>
              <Link href={`/login?${joinParams}`} className="auth-secondary">
                Log in and join
              </Link>
            </div>
          </>
        ),
      };
  }
}
