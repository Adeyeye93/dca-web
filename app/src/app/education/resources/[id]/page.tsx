"use client";

import { use, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  getEducationResource,
  RESOURCE_CATEGORY_LABELS,
  type EducationResource,
  type ResourceCategory,
} from "@/lib/api/immigrantEducation";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { formatDate } from "@/components/dashboard/formatDate";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Tag } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { toneForCategory } from "@/components/app/NoteCard";

const CATEGORIES = Object.keys(RESOURCE_CATEGORY_LABELS) as ResourceCategory[];

export default function EducationResourceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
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
          setError(isApiError(caught) ? describeApiError(caught) : "Couldn't load this resource.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <>
      <PageHeader
        back={{ href: "/education/resources", label: "All resources" }}
        title={resource ? resource.title : "Resource"}
        description={resource?.published_at ? `Published ${formatDate(resource.published_at)}` : undefined}
        actions={
          resource && (
            <Tag tone={toneForCategory(resource.category, CATEGORIES)}>{RESOURCE_CATEGORY_LABELS[resource.category]}</Tag>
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
            {resource.body && <p className="whitespace-pre-wrap text-[15px] leading-[1.7] text-ink">{resource.body}</p>}
            {resource.external_url && (
              <a
                href={resource.external_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-ink underline underline-offset-2"
              >
                Visit the external link
                <ArrowUpRight size={14} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </Card>
        )}
      </PageBody>
    </>
  );
}
