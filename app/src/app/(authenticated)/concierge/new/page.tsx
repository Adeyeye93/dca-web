"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createConciergeRequest,
  RELATIONSHIP_LABELS,
  type RelationshipToMember,
} from "@/lib/api/concierge";
import { isApiError, type ApiFieldErrors } from "@/lib/api/errors";

const RELATIONSHIP_OPTIONS = Object.entries(RELATIONSHIP_LABELS) as [RelationshipToMember, string][];

export default function NewConciergeRequestPage() {
  const router = useRouter();
  const [deceasedName, setDeceasedName] = useState("");
  const [dateOfDeath, setDateOfDeath] = useState("");
  const [relationship, setRelationship] = useState<RelationshipToMember>("spouse");
  const [relationshipOther, setRelationshipOther] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      const request = await createConciergeRequest({
        deceased_name: deceasedName,
        date_of_death: dateOfDeath,
        relationship_to_member: relationship,
        relationship_other_description: relationship === "other" ? relationshipOther : undefined,
      });
      router.push(`/concierge/${request.id}`);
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
      <Link href="/concierge" className="text-sm text-zinc-500 underline underline-offset-2">
        ← All requests
      </Link>

      <div>
        <h1 className="text-lg font-medium">Request concierge support</h1>
        <p className="text-sm text-zinc-600">
          We&apos;re sorry for your loss. Share a few details and our concierge team will help
          coordinate arrangements and reach out with next steps.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Their name
          <input
            required
            value={deceasedName}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setDeceasedName(event.target.value)}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          {fieldErrors.deceased_name?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.deceased_name[0]}</span>
          )}
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Date of death
          <input
            type="date"
            required
            value={dateOfDeath}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setDateOfDeath(event.target.value)}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          {fieldErrors.date_of_death?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.date_of_death[0]}</span>
          )}
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Your relationship to them
          <select
            value={relationship}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              setRelationship(event.target.value as RelationshipToMember)
            }
            className="rounded border border-zinc-300 px-3 py-2"
          >
            {RELATIONSHIP_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          {fieldErrors.relationship_to_member?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.relationship_to_member[0]}</span>
          )}
        </label>

        {relationship === "other" && (
          <label className="flex flex-col gap-1 text-sm">
            Tell us more, since you selected &quot;Other&quot;
            <input
              required
              value={relationshipOther}
              onChange={(event: ChangeEvent<HTMLInputElement>) => setRelationshipOther(event.target.value)}
              className="rounded border border-zinc-300 px-3 py-2"
            />
            {fieldErrors.relationship_other_description?.[0] && (
              <span className="text-xs text-red-600">{fieldErrors.relationship_other_description[0]}</span>
            )}
          </label>
        )}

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
