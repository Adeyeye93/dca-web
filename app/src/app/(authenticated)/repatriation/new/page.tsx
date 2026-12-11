"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createRepatriationRequest,
  REPATRIATION_REASON_LABELS,
  type RepatriationReason,
} from "@/lib/api/repatriation";
import { isApiError, type ApiFieldErrors } from "@/lib/api/errors";

const REASON_OPTIONS = Object.entries(REPATRIATION_REASON_LABELS) as [RepatriationReason, string][];

export default function NewRepatriationRequestPage() {
  const router = useRouter();
  const [destinationCountry, setDestinationCountry] = useState("");
  const [reason, setReason] = useState<RepatriationReason>("medical");
  const [reasonDetail, setReasonDetail] = useState("");
  const [travelTargetDate, setTravelTargetDate] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      const request = await createRepatriationRequest({
        destination_country: destinationCountry,
        reason,
        reason_detail: reason === "other" ? reasonDetail : undefined,
        travel_target_date: travelTargetDate || undefined,
      });
      router.push(`/repatriation/${request.id}`);
    } catch (caught) {
      if (isApiError(caught)) {
        if (caught.kind === "field") {
          setFieldErrors(caught.errors);
        } else if (caught.kind === "detail") {
          setFormError(caught.detail);
        } else {
          setFormError("Network error — check your connection and try again.");
        }
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-lg flex-col gap-6 p-8">
      <Link href="/repatriation" className="text-sm text-zinc-500 underline underline-offset-2">
        ← All requests
      </Link>

      <div>
        <h1 className="text-lg font-medium">Submit a repatriation request</h1>
        <p className="text-sm text-zinc-600">
          Tell us where you need to go and why — our team will follow up with next steps.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Destination country
          <input
            required
            value={destinationCountry}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setDestinationCountry(event.target.value)}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          {fieldErrors.destination_country?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.destination_country[0]}</span>
          )}
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Reason
          <select
            value={reason}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              setReason(event.target.value as RepatriationReason)
            }
            className="rounded border border-zinc-300 px-3 py-2"
          >
            {REASON_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {fieldErrors.reason?.[0] && <span className="text-xs text-red-600">{fieldErrors.reason[0]}</span>}
        </label>

        {reason === "other" && (
          <label className="flex flex-col gap-1 text-sm">
            Please describe the reason
            <textarea
              required
              value={reasonDetail}
              onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setReasonDetail(event.target.value)}
              rows={3}
              className="rounded border border-zinc-300 px-3 py-2"
            />
            {fieldErrors.reason_detail?.[0] && (
              <span className="text-xs text-red-600">{fieldErrors.reason_detail[0]}</span>
            )}
          </label>
        )}

        <label className="flex flex-col gap-1 text-sm">
          Target travel date <span className="text-zinc-400">(optional)</span>
          <input
            type="date"
            value={travelTargetDate}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setTravelTargetDate(event.target.value)}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          {fieldErrors.travel_target_date?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.travel_target_date[0]}</span>
          )}
        </label>

        {formError && <p className="text-sm text-red-600">{formError}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {submitting ? "Submitting…" : "Submit request"}
        </button>
      </form>
    </main>
  );
}
