"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  listEducationResources,
  RESOURCE_CATEGORY_LABELS,
  type EducationResource,
  type ResourceCategory,
} from "@/lib/api/immigrantEducation";
import { describeApiError, isApiError } from "@/lib/api/errors";
import { formatDate } from "@/components/dashboard/formatDate";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Tag } from "@/components/app/Badge";
import { FormError } from "@/components/app/Form";
import { LoadingBlock } from "@/components/app/DetailList";
import { NoteCard, NoteGrid, toneForCategory } from "@/components/app/NoteCard";

const CATEGORIES = Object.keys(RESOURCE_CATEGORY_LABELS) as ResourceCategory[];

export default function EducationResourcesPage() {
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
          setError(isApiError(caught) ? describeApiError(caught) : "Couldn't load resources.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <PageHeader
        title="Resources"
        description="Practical guides on settling in, documentation, housing, and more. Open to everyone, no account needed."
      />
      <PageBody>
        {error ? (
          <FormError message={error} />
        ) : resources === null ? (
          <LoadingBlock />
        ) : resources.length === 0 ? (
          <p className="text-sm text-muted">No resources published yet. Check back soon.</p>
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
                    <Tag tone={toneForCategory(resource.category, CATEGORIES)}>{RESOURCE_CATEGORY_LABELS[resource.category]}</Tag>
                  }
                  title={
                    opensExternally ? (
                      <a href={resource.external_url} target="_blank" rel="noreferrer" className="hover:underline">
                        {resource.title}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      <Link href={`/education/resources/${resource.id}`} className="hover:underline">
                        {resource.title}
                      </Link>
                    )
                  }
                  footer={
                    <>
                      <span className="text-muted">
                        {resource.published_at ? formatDate(resource.published_at) : "Resource"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-ink" aria-hidden="true">
                        {opensExternally ? "External link" : "Read"}
                        <ArrowUpRight size={14} />
                      </span>
                    </>
                  }
                >
                  {hasBody && <p className="line-clamp-3">{resource.body}</p>}
                </NoteCard>
              );
            })}
          </NoteGrid>
        )}
      </PageBody>
    </>
  );
}
