"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { DateOfBirthInput } from "@/components/DateOfBirthInput";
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

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          First name
          <input
            required
            autoComplete="off"
            value={values.first_name}
            onChange={update("first_name")}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          {fieldErrors.first_name?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.first_name[0]}</span>
          )}
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Last name
          <input
            autoComplete="off"
            value={values.last_name}
            onChange={update("last_name")}
            className="rounded border border-zinc-300 px-3 py-2"
          />
          {fieldErrors.last_name?.[0] && (
            <span className="text-xs text-red-600">{fieldErrors.last_name[0]}</span>
          )}
        </label>
      </div>

      <div className="flex flex-col gap-1">
        <label className="flex flex-col gap-1 text-sm">
          Date of birth
          <DateOfBirthInput
            required
            value={values.date_of_birth}
            onChange={update("date_of_birth")}
            className="rounded border border-zinc-300 px-3 py-2"
          />
        </label>
        {dateOfBirthError ? (
          <span className="text-xs text-red-600">{dateOfBirthError}</span>
        ) : looksAdult ? (
          <span className="text-xs text-zinc-600">
            Dependents must be under 18. Anyone 18 or older needs their own login.
          </span>
        ) : (
          <span className="text-xs text-zinc-500">Dependents are children under 18.</span>
        )}
        {looksAdult && onSwitchToLogin && (
          <button
            type="button"
            onClick={() => onSwitchToLogin(values)}
            className="mt-1 self-start rounded border border-zinc-300 px-3 py-1.5 text-xs font-medium"
          >
            Create a login for {values.first_name.trim() || "them"} instead
          </button>
        )}
      </div>

      <label className="flex flex-col gap-1 text-sm">
        Relationship to you
        <select
          required
          value={values.relationship}
          onChange={update("relationship")}
          className="rounded border border-zinc-300 bg-white px-3 py-2"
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
        {fieldErrors.relationship?.[0] && (
          <span className="text-xs text-red-600">{fieldErrors.relationship[0]}</span>
        )}
      </label>

      {formError && <p className="text-sm text-red-600">{formError}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {submitting ? submittingLabel : submitLabel}
      </button>
    </form>
  );
}
