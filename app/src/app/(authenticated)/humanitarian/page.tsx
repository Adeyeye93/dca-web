"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { listHumanitarianCases, ELIGIBILITY_CATEGORY_OPTIONS, type HumanitarianCase } from "@/lib/api/humanitarian";
import { HUMANITARIAN_STATUS_STYLES } from "@/components/dashboard/requestStatusStyles";
import { formatDate } from "@/components/dashboard/formatDate";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { ButtonLink } from "@/components/app/Button";
import { Card } from "@/components/app/Card";
import { DataTable } from "@/components/app/DataTable";
import { StatusPill } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { describeApiError, isApiError } from "@/lib/api/errors";

const ELIGIBILITY_LABELS = Object.fromEntries(ELIGIBILITY_CATEGORY_OPTIONS.map((option) => [option.value, option.label]));

export default function HumanitarianListPage() {
  const [cases, setCases] = useState<HumanitarianCase[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listHumanitarianCases()
      .then((data) => {
        if (!cancelled) setCases(data.results);
      })
      .catch((caught) => {
        if (!cancelled) setError(isApiError(caught) ? describeApiError(caught) : "Couldn't load requests.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <PageHeader
        title="Humanitarian support"
        description="Requests for humanitarian support and their current status."
        actions={
          <ButtonLink href="/humanitarian/new" icon={Plus}>
            Submit a request
          </ButtonLink>
        }
      />
      <PageBody>
        <Card title="Your requests" titleId="requests-heading">
          {error ? (
            <FormError message={error} />
          ) : cases === null ? (
            <LoadingBlock />
          ) : (
            <DataTable
              caption="Your humanitarian support requests"
              columns={[
                {
                  header: "Situation",
                  className: "w-[260px]",
                  cell: (item) => (
                    <Link href={`/humanitarian/${item.id}`} className="font-medium text-ink underline-offset-2 hover:underline">
                      {ELIGIBILITY_LABELS[item.eligibility_category]}
                    </Link>
                  ),
                },
                { header: "Summary", cell: (item) => <span className="line-clamp-2">{item.summary}</span> },
                {
                  header: "Status",
                  className: "w-[220px]",
                  cell: (item) => (
                    <StatusPill tone={HUMANITARIAN_STATUS_STYLES[item.status].tone}>
                      {HUMANITARIAN_STATUS_STYLES[item.status].label}
                    </StatusPill>
                  ),
                },
                { header: "Submitted", className: "w-[130px] whitespace-nowrap", cell: (item) => formatDate(item.created_at) },
              ]}
              rows={cases}
              getKey={(item) => item.id}
              empty="No requests yet. We're here whenever you need us."
            />
          )}
        </Card>
      </PageBody>
    </>
  );
}
