"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  listSeminars,
  registerForSeminar,
  unregisterFromSeminar,
  type Seminar,
} from "@/lib/api/immigrantEducation";
import { describeApiError, isApiError } from "@/lib/api/errors";

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function SeminarsPage() {
  const [seminars, setSeminars] = useState<Seminar[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    listSeminars()
      .then((data) => {
        if (!cancelled) setSeminars(data.results);
      })
      .catch((caught) => {
        if (!cancelled) {
          setError(isApiError(caught) ? describeApiError(caught) : "Couldn't load seminars.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleToggleRegistration(seminar: Seminar) {
    setPendingId(seminar.id);
    setActionErrors((prev) => ({ ...prev, [seminar.id]: "" }));
    try {
      if (seminar.is_registered) {
        await unregisterFromSeminar(seminar.id);
        setSeminars((prev) =>
          prev?.map((item) =>
            item.id === seminar.id
              ? { ...item, is_registered: false, registration_count: Math.max(0, item.registration_count - 1) }
              : item
          ) ?? null
        );
      } else {
        await registerForSeminar(seminar.id);
        setSeminars((prev) =>
          prev?.map((item) =>
            item.id === seminar.id
              ? { ...item, is_registered: true, registration_count: item.registration_count + 1 }
              : item
          ) ?? null
        );
      }
    } catch (caught) {
      setActionErrors((prev) => ({
        ...prev,
        [seminar.id]: isApiError(caught) ? describeApiError(caught) : "Something went wrong. Please try again.",
      }));
    } finally {
      setPendingId(null);
    }
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-8">
      <Link href="/dashboard" className="text-sm text-zinc-500 underline underline-offset-2">
        ← Dashboard
      </Link>

      <div>
        <h1 className="text-lg font-medium">Seminars</h1>
        <p className="text-sm text-zinc-600">Upcoming sessions you can register for.</p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {seminars && seminars.length === 0 && (
        <p className="text-sm text-zinc-500">No seminars scheduled right now.</p>
      )}

      {seminars && seminars.length > 0 && (
        <ul className="flex flex-col gap-3">
          {seminars.map((seminar) => {
            const cancelled = seminar.status === "cancelled";
            return (
              <li key={seminar.id} className="rounded border border-zinc-200 px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{seminar.title}</p>
                    <p className="mt-1 text-xs text-zinc-500">{formatDate(seminar.starts_at)}</p>
                    {seminar.description && (
                      <p className="mt-2 text-sm text-zinc-700">{seminar.description}</p>
                    )}
                    <p className="mt-2 text-xs text-zinc-500">
                      {seminar.registration_count} registered
                      {cancelled && (
                        <span className="ml-2 font-medium text-red-600">Cancelled</span>
                      )}
                    </p>
                  </div>
                  {!cancelled && (
                    <button
                      onClick={() => handleToggleRegistration(seminar)}
                      disabled={pendingId === seminar.id}
                      className="shrink-0 rounded px-3 py-1.5 text-xs font-medium disabled:opacity-50"
                      style={
                        seminar.is_registered
                          ? { border: "1px solid #d4d4d8", color: "#3f3f46" }
                          : { backgroundColor: "#14333A", color: "#FFFFFF" }
                      }
                    >
                      {pendingId === seminar.id
                        ? "…"
                        : seminar.is_registered
                          ? "Unregister"
                          : "Register"}
                    </button>
                  )}
                </div>
                {actionErrors[seminar.id] && (
                  <p className="mt-2 text-xs text-red-600">{actionErrors[seminar.id]}</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
