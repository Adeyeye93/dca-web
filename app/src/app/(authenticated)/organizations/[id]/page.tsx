"use client";

import { use, useEffect, useState } from "react";
import { CircleCheck, CircleDashed, Clock, PauseCircle, type LucideIcon } from "lucide-react";
import {
  getOrganization,
  getRosterStatusCounts,
  canManageOrg,
  formatOrganizationType,
  type OrganizationDetail,
  type RosterStatusCounts,
} from "@/lib/api/organizations";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card, StatCard } from "@/components/app/Card";
import { StatusPill, type Tone } from "@/components/app/Badge";
import { Notice } from "@/components/app/Notice";
import { FormError } from "@/components/app/Form";
import { DetailLayout, DetailList, LoadingBlock } from "@/components/app/DetailList";

const ROSTER_LABELS: { key: keyof Omit<RosterStatusCounts, "organization_id">; label: string; icon: LucideIcon }[] = [
  { key: "pending", label: "Pending members", icon: Clock },
  { key: "active", label: "Active members", icon: CircleCheck },
  { key: "grace", label: "In grace period", icon: PauseCircle },
  { key: "inactive", label: "Inactive members", icon: CircleDashed },
];

const ORG_STATUS: Record<OrganizationDetail["status"], { label: string; tone: Tone }> = {
  approved: { label: "Approved", tone: "green" },
  pending: { label: "Pending review", tone: "orange" },
  rejected: { label: "Not approved", tone: "red" },
};

function websiteHref(url: string): string {
  return /^https?:\/\//.test(url) ? url : `https://${url}`;
}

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

  const status = organization ? ORG_STATUS[organization.status] : null;
  const canManage = organization ? canManageOrg(organization.my_membership) : false;
  const link = "font-medium text-ink underline underline-offset-2";

  return (
    <>
      <PageHeader
        back={{ href: "/dashboard", label: "Dashboard" }}
        title={organization ? organization.name : "Organization"}
        description={organization ? formatOrganizationType(organization.org_type) : undefined}
        actions={status && <StatusPill tone={status.tone}>{status.label}</StatusPill>}
      />
      <PageBody>
        {orgError ? (
          <FormError message={orgError} />
        ) : !organization || !status ? (
          <LoadingBlock />
        ) : (
          <>
            {canManage ? (
              countsError ? (
                <FormError message={countsError} />
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
                  {ROSTER_LABELS.map(({ key, label, icon }) => (
                    <StatCard key={key} icon={icon} label={label} value={counts ? counts[key] : "\u2014"} />
                  ))}
                </div>
              )
            ) : (
              <Notice tone="neutral">You don&apos;t have management access to this organization.</Notice>
            )}
            <DetailLayout
              main={
                <Card title="About" titleId="about-heading">
                  <p className="whitespace-pre-wrap text-sm leading-[1.6] text-ink">
                    {organization.description || "No description yet."}
                  </p>
                </Card>
              }
              side={
                <Card title="Contact" titleId="contact-heading">
                  <DetailList
                    items={[
                      {
                        label: "Email",
                        value: organization.contact_email ? (
                          <a href={`mailto:${organization.contact_email}`} className={link}>
                            {organization.contact_email}
                          </a>
                        ) : (
                          "Not given"
                        ),
                      },
                      {
                        label: "Phone",
                        value: organization.contact_phone ? (
                          <a href={`tel:${organization.contact_phone}`} className={link}>
                            {organization.contact_phone}
                          </a>
                        ) : (
                          "Not given"
                        ),
                      },
                      {
                        label: "Website",
                        value: organization.website ? (
                          <a href={websiteHref(organization.website)} target="_blank" rel="noreferrer" className={link}>
                            {organization.website}
                            <span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        ) : (
                          "Not given"
                        ),
                      },
                      {
                        label: "Your role",
                        value: organization.my_membership?.is_authorized_representative
                          ? "Authorized representative"
                          : organization.my_membership
                            ? "Member"
                            : "Not a member",
                      },
                    ]}
                  />
                </Card>
              }
            />
          </>
        )}
      </PageBody>
    </>
  );
}
