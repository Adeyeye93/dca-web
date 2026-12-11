"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  listConciergeRequests,
  CONCIERGE_STATUS_LABELS,
  type ConciergeRequestItem,
} from "@/lib/api/concierge";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function ConciergeListPage() {
  const [requests, setRequests] = useState<ConciergeRequestItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listConciergeRequests()
      .then((data) => {
        if (!cancelled) setRequests(data.results);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(
            isApiError(caught)
              ? describeApiError(caught)
              : "We couldn't load this right now. Please try again shortly."
          );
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
          <h1 className="text-lg font-medium">Concierge requests</h1>
          <p className="text-sm text-zinc-600">
            We&apos;re sorry for your loss. Here are the requests our concierge team is helping
            coordinate.
          </p>
        </div>
        <Link
          href="/concierge/new"
          className="shrink-0 rounded bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white"
        >
          Request support
        </Link>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {requests && requests.length === 0 && (
        <p className="text-sm text-zinc-500">No concierge requests yet. We&apos;re here whenever you need us.</p>
      )}

      {requests && requests.length > 0 && (
        <ul className="flex flex-col gap-2">
          {requests.map((request) => (
            <li key={request.id}>
              <Link
                href={`/concierge/${request.id}`}
                className="flex items-center justify-between rounded border border-zinc-200 px-4 py-3 text-sm hover:bg-zinc-50"
              >
                <span className="font-medium">{request.deceased_name}</span>
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                  {CONCIERGE_STATUS_LABELS[request.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
