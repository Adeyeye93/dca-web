"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLabels } from "@/i18n/useLabels";
import { listRepatriationRequests, type RepatriationRequestItem } from "@/lib/api/repatriation";
import { REPATRIATION_STATUS_TONES } from "@/components/dashboard/requestStatusStyles";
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
  const t = useTranslations("Requests");
  const labels = useLabels();
  const [requests, setRequests] = useState<RepatriationRequestItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listRepatriationRequests()
      .then((data) => {
        if (!cancelled) setRequests(data.results);
      })
      .catch((caught) => {
        if (!cancelled) setError(isApiError(caught) ? describeApiError(caught) : t("loadListError"));
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  return (
    <>
      <PageHeader
        title={t("repatriation.title")}
        description={t("repatriation.description")}
        actions={
          <ButtonLink href="/repatriation/new" icon={Plus}>
            {t("repatriation.submitA")}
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
              caption={t("repatriation.caption")}
              columns={[
                {
                  header: t("repatriation.destination"),
                  cell: (request) => (
                    <Link href={`/repatriation/${request.id}`} className="font-medium text-ink underline-offset-2 hover:underline">
                      <bdi>{request.destination_country}</bdi>
                    </Link>
                  ),
                },
                { header: t("repatriation.reason"), cell: (request) => labels.repatriationReason(request.reason) },
                {
                  header: t("repatriation.travelDate"),
                  className: "w-[140px] whitespace-nowrap",
                  cell: (request) => (request.travel_target_date ? formatDate(request.travel_target_date) : t("notSet")),
                },
                {
                  header: t("status"),
                  className: "w-[160px]",
                  cell: (request) => (
                    <StatusPill tone={REPATRIATION_STATUS_TONES[request.status]}>{labels.repatriationStatus(request.status)}</StatusPill>
                  ),
                },
                { header: t("submitted"), className: "w-[130px] whitespace-nowrap", cell: (request) => formatDate(request.created_at) },
              ]}
              rows={requests}
              getKey={(request) => request.id}
              empty={t("repatriation.empty")}
            />
          )}
        </Card>
      </PageBody>
    </>
  );
}
