"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  listEducationResources,
  RESOURCE_CATEGORY_LABELS,
  type EducationResource,
} from "@/lib/api/immigrantEducation";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function EducationResourcesPage() {
  const { status } = useAuth();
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
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-8">
      <Link
        href={status === "authenticated" ? "/dashboard" : "/"}
        className="text-sm text-zinc-500 underline underline-offset-2"
      >
        ← {status === "authenticated" ? "Dashboard" : "Home"}
      </Link>

      <div>
        <h1 className="text-lg font-medium">Immigrant education resources</h1>
        <p className="text-sm text-zinc-600">
          Practical guides on settling in, documentation, housing, and more — open to everyone,
          no account needed.
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {resources && resources.length === 0 && (
        <p className="text-sm text-zinc-500">No resources published yet — check back soon.</p>
      )}

      {resources && resources.length > 0 && (
        <ul className="flex flex-col gap-2">
          {resources.map((resource) => {
            const hasBody = resource.body.trim().length > 0;
            const rowClassName =
              "flex items-center justify-between rounded border border-zinc-200 px-4 py-3 text-sm hover:bg-zinc-50";
            const label = (
              <>
                <span className="font-medium">{resource.title}</span>
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                  {RESOURCE_CATEGORY_LABELS[resource.category]}
                </span>
              </>
            );
            return (
              <li key={resource.id}>
                {hasBody || !resource.external_url ? (
                  <Link href={`/education/resources/${resource.id}`} className={rowClassName}>
                    {label}
                  </Link>
                ) : (
                  <a href={resource.external_url} target="_blank" rel="noreferrer" className={rowClassName}>
                    {label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
