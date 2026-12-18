"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLabels } from "@/i18n/useLabels";
import { listHumanitarianCases, type HumanitarianCase } from "@/lib/api/humanitarian";
import { HUMANITARIAN_STATUS_TONES } from "@/components/dashboard/requestStatusStyles";
import { formatDate } from "@/components/dashboard/formatDate";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { ButtonLink } from "@/components/app/Button";
import { Card } from "@/components/app/Card";
import { DataTable } from "@/components/app/DataTable";
import { StatusPill } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function HumanitarianListPage() {
  const t = useTranslations("Requests");
  const labels = useLabels();
  const [cases, setCases] = useState<HumanitarianCase[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listHumanitarianCases()
      .then((data) => {
        if (!cancelled) setCases(data.results);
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
        title={t("humanitarian.title")}
        description={t("humanitarian.description")}
        actions={
          <ButtonLink href="/humanitarian/new" icon={Plus}>
            {t("humanitarian.submitA")}
          </ButtonLink>
        }
      />
      <PageBody>
        <Card title={t("yourRequests")} titleId="requests-heading">
          {error ? (
            <FormError message={error} />
          ) : cases === null ? (
            <LoadingBlock />
          ) : (
            <DataTable
              caption={t("humanitarian.caption")}
              columns={[
                {
                  header: t("humanitarian.situation"),
                  className: "w-[260px]",
                  cell: (item) => (
                    <Link href={`/humanitarian/${item.id}`} className="font-medium text-ink underline-offset-2 hover:underline">
                      {labels.eligibility(item.eligibility_category)}
                    </Link>
                  ),
                },
                { header: t("humanitarian.summary"), cell: (item) => <span className="line-clamp-2">{item.summary}</span> },
                {
                  header: t("status"),
                  className: "w-[220px]",
                  cell: (item) => (
                    <StatusPill tone={HUMANITARIAN_STATUS_TONES[item.status]}>{labels.humanitarianStatus(item.status)}</StatusPill>
                  ),
                },
                { header: t("submitted"), className: "w-[130px] whitespace-nowrap", cell: (item) => formatDate(item.created_at) },
              ]}
              rows={cases}
              getKey={(item) => item.id}
              empty={t("humanitarian.empty")}
            />
          )}
        </Card>
      </PageBody>
    </>
  );
}
