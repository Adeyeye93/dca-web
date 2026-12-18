"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLabels } from "@/i18n/useLabels";
import { listConciergeRequests, type ConciergeRequestItem } from "@/lib/api/concierge";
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
  const t = useTranslations("Requests");
  const labels = useLabels();
  const [requests, setRequests] = useState<ConciergeRequestItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listConciergeRequests()
      .then((data) => {
        if (!cancelled) setRequests(data.results);
      })
      .catch((caught) => {
        if (!cancelled) setError(isApiError(caught) ? describeApiError(caught) : t("concierge.loadError"));
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  return (
    <>
      <PageHeader
        title={t("concierge.title")}
        description={t("concierge.description")}
        actions={
          <ButtonLink href="/concierge/new" icon={Plus}>
            {t("concierge.requestSupport")}
          </ButtonLink>
        }
      />
      <PageBody>
        <Card title={t("yourRequests")} titleId="requests-heading">
          {error ? (
            <FormError message={error} />
          ) : requests === null ? (
            <LoadingBlock />
          ) : (
            <DataTable
              caption={t("concierge.caption")}
              columns={[
                {
                  header: t("concierge.name"),
                  cell: (request) => (
                    <Link href={`/concierge/${request.id}`} className="font-medium text-ink underline-offset-2 hover:underline">
                      <bdi>{request.deceased_name}</bdi>
                    </Link>
                  ),
                },
                {
                  header: t("concierge.relationship"),
                  cell: (request) =>
                    request.relationship_to_member === "other"
                      ? request.relationship_other_description || labels.conciergeRelationship("other")
                      : labels.conciergeRelationship(request.relationship_to_member),
                },
                {
                  header: t("concierge.dateOfDeath"),
                  className: "w-[140px] whitespace-nowrap",
                  cell: (request) => formatDate(request.date_of_death),
                },
                {
                  header: t("status"),
                  className: "w-[230px]",
                  cell: (request) => (
                    <StatusPill tone={CONCIERGE_STATUS_TONES[request.status]}>{labels.conciergeStatus(request.status)}</StatusPill>
                  ),
                },
              ]}
              rows={requests}
              getKey={(request) => request.id}
              empty={t("concierge.empty")}
            />
          )}
        </Card>
      </PageBody>
    </>
  );
}
