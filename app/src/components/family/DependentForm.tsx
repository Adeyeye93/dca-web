"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { DateOfBirthInput } from "@/components/DateOfBirthInput";
import { Button } from "@/components/app/Button";
import { Field, FormError, INPUT_CLASS, fieldA11y } from "@/components/app/Form";
import { isAdultDateOfBirth } from "@/lib/ages";
import { formErrorsFrom, type ApiFieldErrors } from "@/lib/api/errors";
import {
  DEPENDENT_RELATIONSHIP_LABELS,
  type DependentPayload,
  type DependentRelationship,
} from "@/lib/api/family";

export interface DependentFormValues {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  relationship: DependentRelationship | "";
}

interface DependentFormProps {
  initial?: Partial<DependentFormValues>;
  submitLabel: string;
  submittingLabel: string;
  /** Throw the API error as-is. The form shows it next to the right field. */
  onSubmit: (values: DependentPayload) => Promise<void>;
  /**
   * When given, a date of birth that turns out to be 18+ gets an offer to
   * create a login for them instead, with what's typed so far carried over.
   */
  onSwitchToLogin?: (values: DependentFormValues) => void;
}

const RELATIONSHIPS = Object.keys(DEPENDENT_RELATIONSHIP_LABELS) as DependentRelationship[];

/** Name, date of birth and relationship. No email or password: dependents never get a login. */
export function DependentForm({
  initial,
  submitLabel,
  submittingLabel,
  onSubmit,
  onSwitchToLogin,
}: DependentFormProps) {
  const [values, setValues] = useState<DependentFormValues>({
    first_name: initial?.first_name ?? "",
    last_name: initial?.last_name ?? "",
    date_of_birth: initial?.date_of_birth ?? "",
    relationship: initial?.relationship ?? "",
  });
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update(field: keyof DependentFormValues) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setValues((prev) => ({ ...prev, [field]: event.target.value }));
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values.relationship) return; // the select is required; the browser already says so
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      await onSubmit({ ...values, relationship: values.relationship });
    } catch (caught) {
      const errors = formErrorsFrom(caught);
      setFieldErrors(errors.fieldErrors);
      setFormError(errors.formError);
    } finally {
      setSubmitting(false);
    }
  }

  const dateOfBirthError = fieldErrors.date_of_birth?.[0];
  // Shown before submitting too, so nobody fills in the whole form first.
  // The backend's own message takes over once it has answered.
  const looksAdult = isAdultDateOfBirth(values.date_of_birth);

  const error = (field: string) => fieldErrors[field]?.[0];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="First name" htmlFor="dependent-first-name" error={error("first_name")}>
          <input
            {...fieldA11y("dependent-first-name", error("first_name"))}
            required
            autoComplete="off"
            value={values.first_name}
            onChange={update("first_name")}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Last name" htmlFor="dependent-last-name" error={error("last_name")}>
          <input
            {...fieldA11y("dependent-last-name", error("last_name"))}
            autoComplete="off"
            value={values.last_name}
            onChange={update("last_name")}
            className={INPUT_CLASS}
          />
        </Field>
      </div>

      <div className="flex flex-col gap-3">
        <Field
          label="Date of birth"
          htmlFor="dependent-date-of-birth"
          error={dateOfBirthError}
          hint={
            looksAdult
              ? "Dependents must be under 18. Anyone 18 or older needs their own login."
              : "Dependents are children under 18."
          }
        >
          <DateOfBirthInput
            {...fieldA11y("dependent-date-of-birth", dateOfBirthError, true)}
            required
            value={values.date_of_birth}
            onChange={update("date_of_birth")}
            className={INPUT_CLASS}
          />
        </Field>
        {looksAdult && onSwitchToLogin && (
          <div>
            <Button variant="secondary" onClick={() => onSwitchToLogin(values)}>
              Create a login for {values.first_name.trim() || "them"} instead
            </Button>
          </div>
        )}
      </div>

      <Field label="Relationship to you" htmlFor="dependent-relationship" error={error("relationship")}>
        <select
          {...fieldA11y("dependent-relationship", error("relationship"))}
          required
          value={values.relationship}
          onChange={update("relationship")}
          className={INPUT_CLASS}
        >
          <option value="" disabled>
            Choose one
          </option>
          {RELATIONSHIPS.map((relationship) => (
            <option key={relationship} value={relationship}>
              {DEPENDENT_RELATIONSHIP_LABELS[relationship]}
            </option>
          ))}
        </select>
      </Field>

      <FormError message={formError} />

      <div>
        <Button type="submit" disabled={submitting}>
          {submitting ? submittingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
