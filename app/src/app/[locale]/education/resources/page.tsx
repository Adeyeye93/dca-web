"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import {
  listEducationResources,
  RESOURCE_CATEGORIES,
  type EducationResource,
} from "@/lib/api/immigrantEducation";
import { useLabels } from "@/i18n/useLabels";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { formatDate } from "@/components/dashboard/formatDate";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Tag } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { NoteCard, NoteGrid, toneForCategory } from "@/components/app/NoteCard";
import { Link } from "@/i18n/navigation";



export default function EducationResourcesPage() {
  const t = useTranslations("Education.resources");
  const tCommon = useTranslations("Common");
  const labels = useLabels();
  const [resources, setResources] = useState<EducationResource[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listEducationResources()
      .then((data) => {
        if (!cancelled) setResources(data.results);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(isApiError(caught) ? describeApiError(caught) : t("loadError"));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("description")}
      />
      <PageBody>
        {error ? (
          <FormError message={error} />
        ) : resources === null ? (
          <LoadingBlock />
        ) : resources.length === 0 ? (
          <p className="text-sm text-muted">{t("empty")}</p>
        ) : (
          <NoteGrid>
            {resources.map((resource) => {
              const hasBody = resource.body.trim().length > 0;
              // A resource that is only a link opens that link; anything with
              // its own text opens its page here.
              const opensExternally = !hasBody && Boolean(resource.external_url);
              return (
                <NoteCard
                  key={resource.id}
                  tags={
                    <Tag tone={toneForCategory(resource.category, RESOURCE_CATEGORIES)}>{labels.resourceCategory(resource.category)}</Tag>
                  }
                  title={
                    opensExternally ? (
                      <a href={resource.external_url} target="_blank" rel="noreferrer" className="hover:underline">
                        <bdi>{resource.title}</bdi>
                        <span className="sr-only"> {tCommon("opensInNewTab")}</span>
                      </a>
                    ) : (
                      <Link href={`/education/resources/${resource.id}`} className="hover:underline">
                        <bdi>{resource.title}</bdi>
                      </Link>
                    )
                  }
                  footer={
                    <>
                      <span className="text-muted">
                        {resource.published_at ? formatDate(resource.published_at) : t("resource")}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-ink" aria-hidden="true">
                        {opensExternally ? t("external") : t("read")}
                        <ArrowUpRight size={14} className="rtl:-scale-x-100" aria-hidden="true" />
                      </span>
                    </>
                  }
                >
                  {hasBody && <p dir="auto" className="line-clamp-3">{resource.body}</p>}
                </NoteCard>
              );
            })}
          </NoteGrid>
        )}
      </PageBody>
    </>
  );
}
