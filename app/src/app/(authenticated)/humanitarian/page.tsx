"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  listHumanitarianCases,
  ELIGIBILITY_CATEGORY_OPTIONS,
  type HumanitarianCase,
} from "@/lib/api/humanitarian";
import { HUMANITARIAN_STATUS_STYLES } from "@/components/dashboard/requestStatusStyles";
import { describeApiError, isApiError } from "@/lib/api/errors";

const ELIGIBILITY_LABELS = Object.fromEntries(
  ELIGIBILITY_CATEGORY_OPTIONS.map((option) => [option.value, option.label])
);

export default function HumanitarianListPage() {
  const [cases, setCases] = useState<HumanitarianCase[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listHumanitarianCases()
      .then((data) => {
        if (!cancelled) setCases(data.results);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(isApiError(caught) ? describeApiError(caught) : "Couldn't load requests.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-medium">Humanitarian support</h1>
          <p className="text-sm text-zinc-600">Requests for humanitarian support and their current status.</p>
        </div>
        <Link
          href="/humanitarian/new"
          className="rounded bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white"
        >
          Submit a request
        </Link>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {cases && cases.length === 0 && (
        <p className="text-sm text-zinc-500">No requests yet — we&apos;re here whenever you need us.</p>
      )}

      {cases && cases.length > 0 && (
        <ul className="flex flex-col gap-2">
          {cases.map((item) => (
            <li key={item.id}>
              <Link
                href={`/humanitarian/${item.id}`}
                className="flex items-center justify-between rounded border border-zinc-200 px-4 py-3 text-sm hover:bg-zinc-50"
              >
                <span>
                  <span className="font-medium">{ELIGIBILITY_LABELS[item.eligibility_category]}</span>
                </span>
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
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
