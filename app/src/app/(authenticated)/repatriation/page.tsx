"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  listRepatriationRequests,
  REPATRIATION_STATUS_LABELS,
  REPATRIATION_REASON_LABELS,
  type RepatriationRequestItem,
} from "@/lib/api/repatriation";
import { describeApiError, isApiError } from "@/lib/api/errors";

export default function RepatriationListPage() {
  const [requests, setRequests] = useState<RepatriationRequestItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listRepatriationRequests()
      .then((data) => {
        if (!cancelled) setRequests(data.results);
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
          <h1 className="text-lg font-medium">Repatriation requests</h1>
          <p className="text-sm text-zinc-600">
            Requests for repatriation assistance and their current status.
          </p>
        </div>
        <Link
          href="/repatriation/new"
          className="rounded bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white"
        >
          Submit a request
        </Link>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {requests && requests.length === 0 && (
        <p className="text-sm text-zinc-500">No repatriation requests yet.</p>
      )}

      {requests && requests.length > 0 && (
        <ul className="flex flex-col gap-2">
          {requests.map((request) => (
            <li key={request.id}>
              <Link
                href={`/repatriation/${request.id}`}
                className="flex items-center justify-between rounded border border-zinc-200 px-4 py-3 text-sm hover:bg-zinc-50"
              >
                <span>
                  <span className="font-medium">{request.destination_country}</span>
                  <span className="ml-2 text-zinc-500">
                    {REPATRIATION_REASON_LABELS[request.reason]}
                  </span>
                </span>
                <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                  {REPATRIATION_STATUS_LABELS[request.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
