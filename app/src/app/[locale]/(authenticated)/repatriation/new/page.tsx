"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useLabels } from "@/i18n/useLabels";
import { createRepatriationRequest, REPATRIATION_REASONS, type RepatriationReason } from "@/lib/api/repatriation";
import { formErrorsFrom, type ApiFieldErrors } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Button, ButtonLink } from "@/components/app/Button";
import { Field, FormError, INPUT_CLASS, TEXTAREA_CLASS, fieldA11y } from "@/components/app/Form";

export default function NewRepatriationRequestPage() {
  const t = useTranslations("Requests");
  const tCommon = useTranslations("Common");
  const labels = useLabels();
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
      const errors = formErrorsFrom(caught);
      setFieldErrors(errors.fieldErrors);
      setFormError(errors.formError);
      setSubmitting(false);
    }
  }

  const error = (field: string) => fieldErrors[field]?.[0];

  return (
    <>
      <PageHeader
        back={{ href: "/repatriation", label: t("allRequests") }}
        title={t("repatriation.newTitle")}
        description={t("repatriation.newDescription")}
      />
      <PageBody>
        <Card className="max-w-[720px]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label={t("repatriation.destinationCountry")} htmlFor="destination_country" error={error("destination_country")}>
                <input
                  {...fieldA11y("destination_country", error("destination_country"))}
                  required
                  autoComplete="country-name"
                  value={destinationCountry}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => setDestinationCountry(event.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label={t("repatriation.reason")} htmlFor="reason" error={error("reason")}>
                <select
                  {...fieldA11y("reason", error("reason"))}
                  value={reason}
                  onChange={(event: ChangeEvent<HTMLSelectElement>) => setReason(event.target.value as RepatriationReason)}
                  className={INPUT_CLASS}
                >
                  {REPATRIATION_REASONS.map((value) => (
                    <option key={value} value={value}>
                      {labels.repatriationReason(value)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {reason === "other" && (
              <Field label={t("repatriation.describeReason")} htmlFor="reason_detail" error={error("reason_detail")}>
                <textarea
                  {...fieldA11y("reason_detail", error("reason_detail"))}
                  required
                  rows={4}
                  value={reasonDetail}
                  onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setReasonDetail(event.target.value)}
                  className={TEXTAREA_CLASS}
                />
              </Field>
            )}

            <div className="sm:max-w-[calc(50%-10px)]">
              <Field label={t("repatriation.targetDate")} htmlFor="travel_target_date" optional error={error("travel_target_date")}>
                <input
                  {...fieldA11y("travel_target_date", error("travel_target_date"))}
                  type="date"
                  value={travelTargetDate}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => setTravelTargetDate(event.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
            </div>

            <FormError message={formError} />

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={submitting}>
                {submitting ? t("submitting") : t("submitRequest")}
              </Button>
              <ButtonLink href="/repatriation" variant="secondary">
                {tCommon("cancel")}
              </ButtonLink>
            </div>
          </form>
        </Card>
      </PageBody>
    </>
  );
}
