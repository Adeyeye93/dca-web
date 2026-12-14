"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { listConciergeRequests, CONCIERGE_STATUS_LABELS, RELATIONSHIP_LABELS, type ConciergeRequestItem } from "@/lib/api/concierge";
import { CONCIERGE_STATUS_TONES } from "@/components/dashboard/requestStatusStyles";
import { formatDate } from "@/components/dashboard/formatDate";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { ButtonLink } from "@/components/app/Button";
import { Card } from "@/components/app/Card";
import { DataTable } from "@/components/app/DataTable";
import { StatusPill } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function ConciergeListPage() {
  const [requests, setRequests] = useState<ConciergeRequestItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listConciergeRequests()
      .then((data) => {
        if (!cancelled) setRequests(data.results);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(isApiError(caught) ? describeApiError(caught) : "We couldn't load this right now. Please try again shortly.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <PageHeader
        title="Concierge"
        description="We're sorry for your loss. Here are the requests our concierge team is helping to coordinate."
        actions={
          <ButtonLink href="/concierge/new" icon={Plus}>
            Request support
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
              caption="Your concierge requests"
              columns={[
                {
                  header: "Name",
                  cell: (request) => (
                    <Link href={`/concierge/${request.id}`} className="font-medium text-ink underline-offset-2 hover:underline">
                      {request.deceased_name}
                    </Link>
                  ),
                },
                {
                  header: "Relationship",
                  cell: (request) =>
                    request.relationship_to_member === "other"
                      ? request.relationship_other_description || RELATIONSHIP_LABELS.other
                      : RELATIONSHIP_LABELS[request.relationship_to_member],
                },
                { header: "Date of death", className: "w-[140px] whitespace-nowrap", cell: (request) => formatDate(request.date_of_death) },
                {
                  header: "Status",
                  className: "w-[230px]",
                  cell: (request) => (
                    <StatusPill tone={CONCIERGE_STATUS_TONES[request.status]}>{CONCIERGE_STATUS_LABELS[request.status]}</StatusPill>
                  ),
                },
              ]}
              rows={requests}
              getKey={(request) => request.id}
              empty="No concierge requests yet. We're here whenever you need us."
            />
          )}
        </Card>
      </PageBody>
    </>
  );
}
