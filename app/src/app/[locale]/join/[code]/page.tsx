"use client";

import { use, useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { AuthShell, AuthUnderline } from "@/components/auth/AuthShell";
import { useLabels, type Labels } from "@/i18n/useLabels";
import { useAuth } from "@/context/AuthContext";
import { getAffiliatePreview, enrollInOrganization, type OrganizationPreview } from "@/lib/api/organizations";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { Link, useRouter } from "@/i18n/navigation";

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
  const t = useTranslations("Auth.join");
  const tRegister = useTranslations("Auth.register");
  const tError = useTranslations("Errors");
  const labels = useLabels();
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
                : tError("generic"),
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
  }, [authStatus, code, router, tError]);

  const joinParams =
    state.kind === "preview"
      ? new URLSearchParams({ join: code, org: state.organization.name }).toString()
      : "";

  const view = describeState(state, joinParams, t, labels);

  return (
    <AuthShell
      eyebrow={view.eyebrow}
      title={view.title}
      subtitle={view.subtitle}
      asideHeading={tRegister.rich("asideHeading", { underline: (chunks) => <AuthUnderline>{chunks}</AuthUnderline> })}
      asideText={t("asideText")}
    >
      {view.body}
    </AuthShell>
  );
}

interface StateView {
  eyebrow: string;
  title: ReactNode;
  subtitle: ReactNode;
  body?: ReactNode;
}

type JoinTranslator = ReturnType<typeof useTranslations<"Auth.join">>;

function describeState(state: PageState, joinParams: string, t: JoinTranslator, labels: Labels): StateView {
  switch (state.kind) {
    case "loading":
      return { eyebrow: t("invitation"), title: t("checking"), subtitle: t("moment") };
    case "enrolling":
      return { eyebrow: t("invitation"), title: t("joining"), subtitle: t("moment") };
    case "invalid":
      return {
        eyebrow: t("invitation"),
        title: t("invalidTitle"),
        subtitle: t("invalidText"),
      };
    case "not_approved":
      return {
        eyebrow: t("invitation"),
        title: t("reviewTitle"),
        subtitle: t("reviewText"),
      };
    case "error":
      return { eyebrow: t("invitation"), title: t("errorTitle"), subtitle: state.message };
    case "enroll_failed":
      return {
        eyebrow: t("invitation"),
        title: t("failedTitle"),
        subtitle: state.message,
        body: (
          <div className="auth-actions">
            <Link href="/dashboard" className="auth-submit">
              {t("goToDashboard")}
            </Link>
          </div>
        ),
      };
    case "preview":
      return {
        eyebrow: t("invited"),
        title: <bdi>{state.organization.name}</bdi>,
        subtitle: labels.orgType(state.organization.org_type),
        body: (
          <>
            {state.organization.description && <p dir="auto" className="auth-body">{state.organization.description}</p>}
            <div className="auth-actions">
              <Link href={`/register?${joinParams}`} className="auth-submit">
                {t("registerAndJoin")}
              </Link>
              <Link href={`/login?${joinParams}`} className="auth-secondary">
                {t("loginAndJoin")}
              </Link>
            </div>
          </>
        ),
      };
  }
}
