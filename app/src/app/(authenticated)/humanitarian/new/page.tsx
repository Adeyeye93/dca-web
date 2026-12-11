"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createHumanitarianCase,
  ELIGIBILITY_CATEGORY_OPTIONS,
  type EligibilityCategory,
} from "@/lib/api/humanitarian";
import { isApiError, type ApiFieldErrors } from "@/lib/api/errors";

export default function NewHumanitarianCasePage() {
  const router = useRouter();
  const [eligibilityCategory, setEligibilityCategory] = useState<EligibilityCategory>(
    ELIGIBILITY_CATEGORY_OPTIONS[0].value
  );
  const [summary, setSummary] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      const created = await createHumanitarianCase({
        eligibility_category: eligibilityCategory,
        summary,
      });
      router.push(`/humanitarian/${created.id}`);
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
      <Link href="/humanitarian" className="text-sm text-zinc-500 underline underline-offset-2">
        ← All requests
      </Link>

      <div>
        <h1 className="text-lg font-medium">Submit a humanitarian support request</h1>
        <p className="text-sm text-zinc-600">
          Tell us about your situation — our team will review and follow up on next steps.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Which of these best describes your situation?
          <select
            value={eligibilityCategory}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              setEligibilityCategory(event.target.value as EligibilityCategory)
            }
            className="rounded border border-zinc-300 px-3 py-2"
          >
            {ELIGIBILITY_CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {fieldErrors.eligibility_category?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.eligibility_category[0]}</span>
          )}
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Tell us more about what&apos;s going on
          <textarea
            required
            value={summary}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setSummary(event.target.value)}
            rows={5}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          {fieldErrors.summary?.[0] && <span className="text-xs text-red-600">{fieldErrors.summary[0]}</span>}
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
