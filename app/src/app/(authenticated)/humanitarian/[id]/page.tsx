"use client";

import { use, useEffect, useState } from "react";
import { getHumanitarianCase, ELIGIBILITY_CATEGORY_OPTIONS, type HumanitarianCase } from "@/lib/api/humanitarian";
import { HUMANITARIAN_STATUS_STYLES } from "@/components/dashboard/requestStatusStyles";
import { formatDate } from "@/components/dashboard/formatDate";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { StatusPill } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { DetailLayout, DetailList, LoadingBlock } from "@/components/app/DetailList";
import { describeApiError, isApiError } from "@/lib/api/errors";

const ELIGIBILITY_LABELS = Object.fromEntries(ELIGIBILITY_CATEGORY_OPTIONS.map((option) => [option.value, option.label]));

export default function HumanitarianDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [item, setItem] = useState<HumanitarianCase | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getHumanitarianCase(id)
      .then((data) => {
        if (!cancelled) setItem(data);
      })
      .catch((caught) => {
        if (!cancelled) setError(isApiError(caught) ? describeApiError(caught) : "Couldn't load this request.");
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const status = item ? HUMANITARIAN_STATUS_STYLES[item.status] : null;

  return (
    <>
      <PageHeader
        back={{ href: "/humanitarian", label: "All requests" }}
        title={item ? ELIGIBILITY_LABELS[item.eligibility_category] : "Humanitarian request"}
        actions={status && <StatusPill tone={status.tone}>{status.label}</StatusPill>}
      />
      <PageBody>
        {error ? (
          <FormError message={error} />
        ) : !item || !status ? (
          <LoadingBlock />
        ) : (
          <DetailLayout
            main={
              <>
                <Card title="Your request" titleId="summary-heading">
                  <p className="whitespace-pre-wrap text-sm leading-[1.6] text-ink">{item.summary}</p>
                </Card>
                {item.closed_reason && (
                  <Card title="Closing note" titleId="closing-heading">
                    <p className="whitespace-pre-wrap text-sm leading-[1.6] text-ink">{item.closed_reason}</p>
                  </Card>
                )}
              </>
            }
            side={
              <Card title="Details" titleId="details-heading">
                <DetailList
                  items={[
                    { label: "Status", value: <StatusPill tone={status.tone}>{status.label}</StatusPill> },
                    { label: "Situation", value: ELIGIBILITY_LABELS[item.eligibility_category] },
                    { label: "Submitted", value: formatDate(item.created_at) },
                    { label: "Last updated", value: formatDate(item.updated_at) },
                    ...(item.closed_at ? [{ label: "Closed", value: formatDate(item.closed_at) }] : []),
                    {
                      label: "Case worker",
                      value: item.assigned_to !== null ? "Assigned to a member of our team" : "Not assigned yet",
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
