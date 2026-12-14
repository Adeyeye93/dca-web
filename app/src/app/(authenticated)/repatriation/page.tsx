"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { listRepatriationRequests, REPATRIATION_REASON_LABELS, type RepatriationRequestItem } from "@/lib/api/repatriation";
import { REPATRIATION_STATUS_STYLES } from "@/components/dashboard/requestStatusStyles";
import { formatDate } from "@/components/dashboard/formatDate";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { ButtonLink } from "@/components/app/Button";
import { Card } from "@/components/app/Card";
import { DataTable } from "@/components/app/DataTable";
import { StatusPill } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function RepatriationListPage() {
  const [requests, setRequests] = useState<RepatriationRequestItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listRepatriationRequests()
      .then((data) => {
        if (!cancelled) setRequests(data.results);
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
        title="Repatriation"
        description="Requests for repatriation assistance and their current status."
        actions={
          <ButtonLink href="/repatriation/new" icon={Plus}>
            Submit a request
          </ButtonLink>
        }
      />
      <PageBody>
        <Card title="Your requests" titleId="requests-heading">
          {error ? (
            <FormError message={error} />
          ) : requests === null ? (
            <LoadingBlock />
          ) : (
            <DataTable
              caption="Your repatriation requests"
              columns={[
                {
                  header: "Destination",
                  cell: (request) => (
                    <Link href={`/repatriation/${request.id}`} className="font-medium text-ink underline-offset-2 hover:underline">
                      {request.destination_country}
                    </Link>
                  ),
                },
                { header: "Reason", cell: (request) => REPATRIATION_REASON_LABELS[request.reason] },
                {
                  header: "Travel date",
                  className: "w-[140px] whitespace-nowrap",
                  cell: (request) => (request.travel_target_date ? formatDate(request.travel_target_date) : "Not set"),
                },
                {
                  header: "Status",
                  className: "w-[160px]",
                  cell: (request) => (
                    <StatusPill tone={REPATRIATION_STATUS_STYLES[request.status].tone}>
                      {REPATRIATION_STATUS_STYLES[request.status].label}
                    </StatusPill>
                  ),
                },
                { header: "Submitted", className: "w-[130px] whitespace-nowrap", cell: (request) => formatDate(request.created_at) },
              ]}
              rows={requests}
              getKey={(request) => request.id}
              empty="No repatriation requests yet."
            />
          )}
        </Card>
      </PageBody>
    </>
  );
}
