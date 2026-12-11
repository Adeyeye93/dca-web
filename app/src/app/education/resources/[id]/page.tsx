"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  getEducationResource,
  RESOURCE_CATEGORY_LABELS,
  type EducationResource,
} from "@/lib/api/immigrantEducation";
import { describeApiError, isApiError } from "@/lib/api/errors";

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
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <Link href="/education/resources" className="text-sm text-zinc-500 underline underline-offset-2">
        ← All resources
      </Link>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {resource && (
        <div>
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-medium">{resource.title}</h1>
            <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
              {RESOURCE_CATEGORY_LABELS[resource.category]}
            </span>
          </div>

          {resource.body && (
            <p className="mt-4 whitespace-pre-wrap text-sm text-zinc-800">{resource.body}</p>
          )}

          {resource.external_url && (
            <a
              href={resource.external_url}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-block text-sm font-medium underline underline-offset-2"
              style={{ color: "#A06A30" }}
            >
              Visit external link →
            </a>
          )}
        </div>
      )}
    </main>
  );
}
