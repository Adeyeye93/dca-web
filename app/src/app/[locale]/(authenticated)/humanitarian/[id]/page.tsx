"use client";

import { use, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useLabels } from "@/i18n/useLabels";
import { getHumanitarianCase, type HumanitarianCase } from "@/lib/api/humanitarian";
import { HUMANITARIAN_STATUS_TONES } from "@/components/dashboard/requestStatusStyles";
import { formatDate } from "@/components/dashboard/formatDate";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { StatusPill } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { DetailLayout, DetailList, LoadingBlock } from "@/components/app/DetailList";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function HumanitarianDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations("Requests");
  const labels = useLabels();
  const [item, setItem] = useState<HumanitarianCase | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getHumanitarianCase(id)
      .then((data) => {
        if (!cancelled) setItem(data);
      })
      .catch((caught) => {
        if (!cancelled) setError(isApiError(caught) ? describeApiError(caught) : t("loadOneError"));
      });
    return () => {
      cancelled = true;
    };
  }, [id, t]);

  const status = item && (
    <StatusPill tone={HUMANITARIAN_STATUS_TONES[item.status]}>{labels.humanitarianStatus(item.status)}</StatusPill>
  );

  return (
    <>
      <PageHeader
        back={{ href: "/humanitarian", label: t("allRequests") }}
        title={item ? labels.eligibility(item.eligibility_category) : t("humanitarian.fallbackTitle")}
        actions={status}
      />
      <PageBody>
        {error ? (
          <FormError message={error} />
        ) : !item ? (
          <LoadingBlock />
        ) : (
          <DetailLayout
            main={
              <>
                <Card title={t("humanitarian.yourRequest")} titleId="summary-heading">
                  <p dir="auto" className="whitespace-pre-wrap text-sm leading-[1.6] text-ink">{item.summary}</p>
                </Card>
                {item.closed_reason && (
                  <Card title={t("humanitarian.closingNote")} titleId="closing-heading">
                    <p dir="auto" className="whitespace-pre-wrap text-sm leading-[1.6] text-ink">{item.closed_reason}</p>
                  </Card>
                )}
              </>
            }
            side={
              <Card title={t("details")} titleId="details-heading">
                <DetailList
                  items={[
                    { label: t("status"), value: status },
                    { label: t("humanitarian.situation"), value: labels.eligibility(item.eligibility_category) },
                    { label: t("submitted"), value: formatDate(item.created_at) },
                    { label: t("lastUpdated"), value: formatDate(item.updated_at) },
                    ...(item.closed_at ? [{ label: t("humanitarian.closed"), value: formatDate(item.closed_at) }] : []),
                    {
                      label: t("humanitarian.caseWorker"),
                      value: item.assigned_to !== null ? t("assigned") : t("notAssigned"),
                    },
                  ]}
                />
              </Card>
            }
          />
        )}
      </PageBody>
    </>
  );
}
