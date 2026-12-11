"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  getHumanitarianCase,
  ELIGIBILITY_CATEGORY_OPTIONS,
  type HumanitarianCase,
} from "@/lib/api/humanitarian";
import { HUMANITARIAN_STATUS_STYLES } from "@/components/dashboard/requestStatusStyles";
import { describeApiError, isApiError } from "@/lib/api/errors";

const ELIGIBILITY_LABELS = Object.fromEntries(
  ELIGIBILITY_CATEGORY_OPTIONS.map((option) => [option.value, option.label])
);

export default function HumanitarianDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [item, setItem] = useState<HumanitarianCase | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getHumanitarianCase(id)
      .then((data) => {
        if (!cancelled) setItem(data);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(isApiError(caught) ? describeApiError(caught) : "Couldn't load this request.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <Link href="/humanitarian" className="text-sm text-zinc-500 underline underline-offset-2">
        ← All requests
      </Link>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {item && (
        <div>
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-medium">{ELIGIBILITY_LABELS[item.eligibility_category]}</h1>
            <span
              className="rounded-full border px-2.5 py-1 text-xs font-medium"
              style={{
                backgroundColor: HUMANITARIAN_STATUS_STYLES[item.status].bg,
                color: HUMANITARIAN_STATUS_STYLES[item.status].text,
                borderColor: HUMANITARIAN_STATUS_STYLES[item.status].border,
              }}
            >
              {HUMANITARIAN_STATUS_STYLES[item.status].label}
            </span>
          </div>
          <dl className="mt-3 grid grid-cols-1 gap-y-2 text-sm">
            <dt className="text-zinc-500">Summary</dt>
            <dd className="whitespace-pre-wrap">{item.summary}</dd>
            {item.closed_reason && (
              <>
                <dt className="mt-2 text-zinc-500">Closing note</dt>
                <dd>{item.closed_reason}</dd>
              </>
            )}
          </dl>
        </div>
      )}
    </main>
  );
}
