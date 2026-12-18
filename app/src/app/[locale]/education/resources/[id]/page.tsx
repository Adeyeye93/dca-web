"use client";

import { use, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import {
  getEducationResource,
  RESOURCE_CATEGORIES,
  type EducationResource,
} from "@/lib/api/immigrantEducation";
import { useLabels } from "@/i18n/useLabels";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { formatDate } from "@/components/dashboard/formatDate";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Tag } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { toneForCategory } from "@/components/app/NoteCard";



export default function EducationResourceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations("Education.resources");
  const tCommon = useTranslations("Common");
  const labels = useLabels();
  const [resource, setResource] = useState<EducationResource | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getEducationResource(id)
      .then((data) => {
        if (!cancelled) setResource(data);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(isApiError(caught) ? describeApiError(caught) : t("loadOneError"));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id, t]);

  return (
    <>
      <PageHeader
        back={{ href: "/education/resources", label: t("back") }}
        title={resource ? <bdi>{resource.title}</bdi> : t("fallbackTitle")}
        description={resource?.published_at ? t("published", { date: formatDate(resource.published_at) }) : undefined}
        actions={
          resource && (
            <Tag tone={toneForCategory(resource.category, RESOURCE_CATEGORIES)}>{labels.resourceCategory(resource.category)}</Tag>
          )
        }
      />
      <PageBody>
        {error ? (
          <FormError message={error} />
        ) : !resource ? (
          <LoadingBlock />
        ) : (
          <Card className="max-w-[760px]">
            {resource.body && <p dir="auto" className="whitespace-pre-wrap text-[15px] leading-[1.7] text-ink">{resource.body}</p>}
            {resource.external_url && (
              <a
                href={resource.external_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-ink underline underline-offset-2"
              >
                {t("visit")}
                <ArrowUpRight size={14} className="rtl:-scale-x-100" aria-hidden="true" />
                <span className="sr-only"> {tCommon("opensInNewTab")}</span>
              </a>
            )}
          </Card>
        )}
      </PageBody>
    </>
  );
}
