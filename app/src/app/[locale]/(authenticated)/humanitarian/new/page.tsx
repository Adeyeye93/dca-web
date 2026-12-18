"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useLabels } from "@/i18n/useLabels";
import { createHumanitarianCase, ELIGIBILITY_CATEGORIES, type EligibilityCategory } from "@/lib/api/humanitarian";
import { formErrorsFrom, type ApiFieldErrors } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Button, ButtonLink } from "@/components/app/Button";
import { Field, FormError, INPUT_CLASS, TEXTAREA_CLASS, fieldA11y } from "@/components/app/Form";

export default function NewHumanitarianCasePage() {
  const t = useTranslations("Requests");
  const tCommon = useTranslations("Common");
  const labels = useLabels();
  const router = useRouter();
  const [eligibilityCategory, setEligibilityCategory] = useState<EligibilityCategory>(ELIGIBILITY_CATEGORIES[0]);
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
        back={{ href: "/humanitarian", label: t("allRequests") }}
        title={t("humanitarian.newTitle")}
        description={t("humanitarian.newDescription")}
      />
      <PageBody>
        <Card className="max-w-[720px]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Field label={t("humanitarian.categoryLabel")} htmlFor="eligibility_category" error={categoryError}>
              <select
                {...fieldA11y("eligibility_category", categoryError)}
                value={eligibilityCategory}
                onChange={(event: ChangeEvent<HTMLSelectElement>) => setEligibilityCategory(event.target.value as EligibilityCategory)}
                className={INPUT_CLASS}
              >
                {ELIGIBILITY_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {labels.eligibility(category)}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={t("humanitarian.summaryLabel")} htmlFor="summary" error={summaryError}>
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
                {submitting ? t("submitting") : t("submitRequest")}
              </Button>
              <ButtonLink href="/humanitarian" variant="secondary">
                {tCommon("cancel")}
              </ButtonLink>
            </div>
          </form>
        </Card>
      </PageBody>
    </>
  );
}
