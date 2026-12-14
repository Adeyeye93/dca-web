"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createHumanitarianCase, ELIGIBILITY_CATEGORY_OPTIONS, type EligibilityCategory } from "@/lib/api/humanitarian";
import { formErrorsFrom, type ApiFieldErrors } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Button, ButtonLink } from "@/components/app/Button";
import { Field, FormError, INPUT_CLASS, TEXTAREA_CLASS, fieldA11y } from "@/components/app/Form";

export default function NewHumanitarianCasePage() {
  const router = useRouter();
  const [eligibilityCategory, setEligibilityCategory] = useState<EligibilityCategory>(ELIGIBILITY_CATEGORY_OPTIONS[0].value);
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
      const created = await createHumanitarianCase({ eligibility_category: eligibilityCategory, summary });
      router.push(`/humanitarian/${created.id}`);
    } catch (caught) {
      const errors = formErrorsFrom(caught);
      setFieldErrors(errors.fieldErrors);
      setFormError(errors.formError);
      setSubmitting(false);
    }
  }

  const categoryError = fieldErrors.eligibility_category?.[0];
  const summaryError = fieldErrors.summary?.[0];

  return (
    <>
      <PageHeader
        back={{ href: "/humanitarian", label: "All requests" }}
        title="Submit a humanitarian support request"
        description="Tell us about your situation. Our team will review it and follow up on next steps."
      />
      <PageBody>
        <Card className="max-w-[720px]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Field label="Which of these best describes your situation?" htmlFor="eligibility_category" error={categoryError}>
              <select
                {...fieldA11y("eligibility_category", categoryError)}
                value={eligibilityCategory}
                onChange={(event: ChangeEvent<HTMLSelectElement>) => setEligibilityCategory(event.target.value as EligibilityCategory)}
                className={INPUT_CLASS}
              >
                {ELIGIBILITY_CATEGORY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Tell us more about what's going on" htmlFor="summary" error={summaryError}>
              <textarea
                {...fieldA11y("summary", summaryError)}
                required
                rows={6}
                value={summary}
                onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setSummary(event.target.value)}
                className={TEXTAREA_CLASS}
              />
            </Field>

            <FormError message={formError} />

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit request"}
              </Button>
              <ButtonLink href="/humanitarian" variant="secondary">
                Cancel
              </ButtonLink>
            </div>
          </form>
        </Card>
      </PageBody>
    </>
  );
}
