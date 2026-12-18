"use client";

import { Suspense, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { AddFamilyFlow } from "@/components/family/AddFamilyFlow";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { LoadingBlock } from "@/components/app/DetailList";
import { getDependent, type Dependent } from "@/lib/api/family";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function AddFamilyMemberPage() {
  return (
    <Suspense fallback={null}>
      <AddFamilyMemberContent />
    </Suspense>
  );
}

type DependentLookup =
  | { kind: "none" }
  | { kind: "loading" }
  | { kind: "found"; dependent: Dependent }
  | { kind: "error"; message: string };

/**
 * `?dependent=<id>` comes from the "create their login" prompt for a
 * dependent who has turned 18. Only the id is in the URL. Their name and
 * date of birth are fetched here, from the sponsor's own dependent response.
 */
function AddFamilyMemberContent() {
  const searchParams = useSearchParams();
  const t = useTranslations("Family.add");
  const dependentId = searchParams.get("dependent");
  const [lookup, setLookup] = useState<DependentLookup>(dependentId ? { kind: "loading" } : { kind: "none" });

  useEffect(() => {
    if (!dependentId) return;
    let cancelled = false;
    getDependent(dependentId)
      .then((dependent) => {
        if (!cancelled) setLookup({ kind: "found", dependent });
      })
      .catch((caught) => {
        if (!cancelled) {
          setLookup({
            kind: "error",
            message: isApiError(caught) ? describeApiError(caught) : t("lookupFallback"),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [dependentId, t]);

  if (lookup.kind === "loading") {
    return (
      <>
        <PageHeader back={{ href: "/family", label: t("back") }} title={t("loginTitle")} />
        <PageBody>
          <LoadingBlock />
        </PageBody>
      </>
    );
  }

  // Only a dependent who has actually turned 18 is carried over. Anyone else
  // would just be refused a login, so the plain form shows instead.
  const fromDependent = lookup.kind === "found" && lookup.dependent.turned_18 ? lookup.dependent : null;

  return (
    <AddFamilyFlow
      initialMode="login"
      fromDependent={fromDependent}
      lookupError={lookup.kind === "error" ? lookup.message : null}
    />
  );
}
