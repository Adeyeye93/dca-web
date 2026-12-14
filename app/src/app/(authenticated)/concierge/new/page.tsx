"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createConciergeRequest, RELATIONSHIP_LABELS, type RelationshipToMember } from "@/lib/api/concierge";
import { formErrorsFrom, type ApiFieldErrors } from "@/lib/api/errors";
import { PageBody, PageHeader } from "@/components/app/PageHeader";
import { Card } from "@/components/app/Card";
import { Button, ButtonLink } from "@/components/app/Button";
import { Field, FormError, INPUT_CLASS, fieldA11y } from "@/components/app/Form";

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
        back={{ href: "/concierge", label: "All requests" }}
        title="Request concierge support"
        description="We're sorry for your loss. Share a few details and our concierge team will help coordinate arrangements and reach out with next steps."
      />
      <PageBody>
        <Card className="max-w-[720px]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Field label="Their name" htmlFor="deceased_name" error={error("deceased_name")}>
              <input
                {...fieldA11y("deceased_name", error("deceased_name"))}
                required
                value={deceasedName}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setDeceasedName(event.target.value)}
                className={INPUT_CLASS}
              />
            </Field>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Field label="Date of death" htmlFor="date_of_death" error={error("date_of_death")}>
                <input
                  {...fieldA11y("date_of_death", error("date_of_death"))}
                  type="date"
                  required
                  value={dateOfDeath}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => setDateOfDeath(event.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Your relationship to them" htmlFor="relationship_to_member" error={error("relationship_to_member")}>
                <select
                  {...fieldA11y("relationship_to_member", error("relationship_to_member"))}
                  value={relationship}
                  onChange={(event: ChangeEvent<HTMLSelectElement>) => setRelationship(event.target.value as RelationshipToMember)}
                  className={INPUT_CLASS}
                >
                  {RELATIONSHIP_OPTIONS.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {relationship === "other" && (
              <Field
                label='Tell us more, since you chose "Other"'
                htmlFor="relationship_other_description"
                error={error("relationship_other_description")}
              >
                <input
                  {...fieldA11y("relationship_other_description", error("relationship_other_description"))}
                  required
                  value={relationshipOther}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => setRelationshipOther(event.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
            )}

            <FormError message={formError} />

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit request"}
              </Button>
              <ButtonLink href="/concierge" variant="secondary">
                Cancel
              </ButtonLink>
            </div>
          </form>
        </Card>
      </PageBody>
    </>
  );
}
