"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  getOrganization,
  getRosterStatusCounts,
  canManageOrg,
  formatOrganizationType,
  type OrganizationDetail,
  type RosterStatusCounts,
} from "@/lib/api/organizations";
import { describeApiError, isApiError } from "@/lib/api/errors";

const ROSTER_LABELS: { key: keyof Omit<RosterStatusCounts, "organization_id">; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "active", label: "Active" },
  { key: "grace", label: "Grace" },
  { key: "inactive", label: "Inactive" },
];

export default function OrganizationManagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [organization, setOrganization] = useState<OrganizationDetail | null>(null);
  const [orgError, setOrgError] = useState<string | null>(null);
  const [counts, setCounts] = useState<RosterStatusCounts | null>(null);
  const [countsError, setCountsError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getOrganization(id)
      .then((data) => {
        if (cancelled) return;
        setOrganization(data);
        if (canManageOrg(data.my_membership)) {
          getRosterStatusCounts(id)
            .then((result) => {
              if (!cancelled) setCounts(result);
            })
            .catch((caught) => {
              if (!cancelled) {
                setCountsError(
                  isApiError(caught) ? describeApiError(caught) : "Couldn't load roster counts."
                );
              }
            });
        }
      })
      .catch((caught) => {
        if (!cancelled) {
          setOrgError(isApiError(caught) ? describeApiError(caught) : "Couldn't load this organization.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <Link href="/dashboard" className="text-sm text-zinc-500 underline underline-offset-2">
        ← Dashboard
      </Link>

      {orgError && <p className="text-sm text-red-600">{orgError}</p>}

      {organization && (
        <>
          <div>
            <h1 className="text-lg font-medium">{organization.name}</h1>
            <p className="text-sm text-zinc-600">{formatOrganizationType(organization.org_type)}</p>
          </div>

          {canManageOrg(organization.my_membership) ? (
            <div>
              <h2 className="text-base font-semibold text-zinc-900">Roster</h2>
              {countsError && <p className="mt-1 text-sm text-red-600">{countsError}</p>}
              {counts && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {ROSTER_LABELS.map(({ key, label }) => (
                    <div
                      key={key}
                      className="rounded border border-zinc-200 px-4 py-3 text-center"
                    >
                      <div className="text-2xl font-semibold text-zinc-900">{counts[key]}</div>
                      <div className="text-xs text-zinc-500">{label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-zinc-500">
              You don&apos;t have management access to this organization.
            </p>
          )}
        </>
      )}
    </main>
  );
}
