"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AddFamilyFlow } from "@/components/family/AddFamilyFlow";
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
            message: isApiError(caught) ? describeApiError(caught) : "Couldn't load that dependent.",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [dependentId]);

  if (lookup.kind === "loading") {
    return (
      <main className="mx-auto max-w-lg p-8">
        <p className="text-sm text-zinc-500">Loading…</p>
      </main>
    );
  }

  // Only a dependent who has actually turned 18 is carried over. Anyone else
  // would just be refused a login, so the plain form shows instead.
  const fromDependent = lookup.kind === "found" && lookup.dependent.turned_18 ? lookup.dependent : null;

  return (
    <>
      {lookup.kind === "error" && (
        <p className="mx-auto mt-8 max-w-lg px-8 text-sm text-red-600">
          We couldn&apos;t load that dependent ({lookup.message}). You can still add a family member below.
        </p>
      )}
      <AddFamilyFlow initialMode="login" fromDependent={fromDependent} />
    </>
  );
}
