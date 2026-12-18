"use client";

import { use, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { CircleCheck, CircleDashed, Clock, PauseCircle, type LucideIcon } from "lucide-react";
import {
  getOrganization,
  getRosterStatusCounts,
  canManageOrg,
  type OrganizationDetail,
  type RosterStatusCounts,
} from "@/lib/api/organizations";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { useLabels } from "@/i18n/useLabels";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card, StatCard } from "@/components/app/Card";
import { StatusPill, type Tone } from "@/components/app/Badge";
import { Notice } from "@/components/app/Notice";
import { FormError } from "@/components/app/Form";
import { DetailLayout, DetailList, LoadingBlock } from "@/components/app/DetailList";

const ROSTER_LABELS: { key: keyof Omit<RosterStatusCounts, "organization_id">; icon: LucideIcon }[] = [
  { key: "pending", icon: Clock },
  { key: "active", icon: CircleCheck },
  { key: "grace", icon: PauseCircle },
  { key: "inactive", icon: CircleDashed },
];

const ORG_STATUS_TONE: Record<OrganizationDetail["status"], Tone> = {
  approved: "green",
  pending: "orange",
  rejected: "red",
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
  const t = useTranslations("Organization");
  const tCommon = useTranslations("Common");
  const labels = useLabels();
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
                  isApiError(caught) ? describeApiError(caught) : t("countsError")
                );
              }
            });
        }
      })
      .catch((caught) => {
        if (!cancelled) {
          setOrgError(isApiError(caught) ? describeApiError(caught) : t("loadError"));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id, t]);

  const status = organization ? { tone: ORG_STATUS_TONE[organization.status], label: labels.orgStatus(organization.status) } : null;
  const canManage = organization ? canManageOrg(organization.my_membership) : false;
  const link = "font-medium text-ink underline underline-offset-2";

  return (
    <>
      <PageHeader
        back={{ href: "/dashboard", label: t("back") }}
        title={organization ? <bdi>{organization.name}</bdi> : t("fallbackTitle")}
        description={organization ? labels.orgType(organization.org_type) : undefined}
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
                  {ROSTER_LABELS.map(({ key, icon }) => (
                    <StatCard key={key} icon={icon} label={t(`stats.${key}`)} value={counts ? counts[key] : "\u2014"} />
                  ))}
                </div>
              )
            ) : (
              <Notice tone="neutral">{t("noAccess")}</Notice>
            )}
            <DetailLayout
              main={
                <Card title={t("about")} titleId="about-heading">
                  <p dir="auto" className="whitespace-pre-wrap text-sm leading-[1.6] text-ink">
                    {organization.description || t("noDescription")}
                  </p>
                </Card>
              }
              side={
                <Card title={t("contact")} titleId="contact-heading">
                  <DetailList
                    items={[
                      {
                        label: t("email"),
                        value: organization.contact_email ? (
                          <a href={`mailto:${organization.contact_email}`} className={link} dir="ltr">
                            {organization.contact_email}
                          </a>
                        ) : (
                          tCommon("notGiven")
                        ),
                      },
                      {
                        label: t("phone"),
                        value: organization.contact_phone ? (
                          <a href={`tel:${organization.contact_phone}`} className={link} dir="ltr">
                            {organization.contact_phone}
                          </a>
                        ) : (
                          tCommon("notGiven")
                        ),
                      },
                      {
                        label: t("website"),
                        value: organization.website ? (
                          <a href={websiteHref(organization.website)} target="_blank" rel="noreferrer" className={link}>
                            <span dir="ltr">{organization.website}</span>
                            <span className="sr-only"> {tCommon("opensInNewTab")}</span>
                          </a>
                        ) : (
                          tCommon("notGiven")
                        ),
                      },
                      {
                        label: t("role"),
                        value: organization.my_membership?.is_authorized_representative
                          ? t("authorizedRepresentative")
                          : organization.my_membership
                            ? t("member")
                            : t("notMember"),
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
