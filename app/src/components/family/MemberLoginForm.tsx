"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { DateOfBirthInput } from "@/components/DateOfBirthInput";
import { Button } from "@/components/app/Button";
import { CHECKBOX_CLASS, Field, FormError, INPUT_CLASS, fieldA11y } from "@/components/app/Form";
import { isMinorDateOfBirth } from "@/lib/ages";
import { formErrorsFrom, type ApiFieldErrors } from "@/lib/api/errors";
import { createFamilyMember } from "@/lib/api/family";

export interface PersonBasics {
  first_name: string;
  last_name: string;
  date_of_birth: string;
}

interface MemberLoginFormProps {
  initial?: Partial<PersonBasics>;
  /** Called after the login is created. */
  onCreated: () => Promise<void> | void;
  /** An under-18 date of birth offers the dependent form instead, with the name and date carried over. */
  onSwitchToDependent: (values: PersonBasics) => void;
}

/** A family member with their own login: adults 18+ only. */
export function MemberLoginForm({ initial, onCreated, onSwitchToDependent }: MemberLoginFormProps) {
  const [firstName, setFirstName] = useState(initial?.first_name ?? "");
  const [lastName, setLastName] = useState(initial?.last_name ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(initial?.date_of_birth ?? "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmsAdult, setConfirmsAdult] = useState(false);
  const [canManageAccountInfo, setCanManageAccountInfo] = useState(true);
  const [canUploadDocuments, setCanUploadDocuments] = useState(false);
  const [canMakePayments, setCanMakePayments] = useState(false);
  const [canRespondToVerification, setCanRespondToVerification] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ApiFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setSubmitting(true);
    try {
      await createFamilyMember({
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        date_of_birth: dateOfBirth,
        confirms_adult: confirmsAdult,
        can_manage_account_info: canManageAccountInfo,
        can_upload_documents: canUploadDocuments,
        can_make_payments: canMakePayments,
        can_respond_to_verification: canRespondToVerification,
      });
    } catch (caught) {
      const errors = formErrorsFrom(caught);
      setFieldErrors(errors.fieldErrors);
      setFormError(errors.formError);
      setSubmitting(false);
      return;
    }
    // Outside the try: a failure in onCreated (e.g. tidying up a dependent
    // record) isn't a failure to create the login, and must not show as one.
    await onCreated();
    setSubmitting(false);
  }

  const dateOfBirthError = fieldErrors.date_of_birth?.[0];
  // The backend's own message wins once it has answered ("Under-18s can't
  // have a login. Add them as a dependent instead."). Before that, the same
  // offer appears as soon as an under-18 date is entered, so nobody types an
  // email and password for a child first.
  const isMinor = isMinorDateOfBirth(dateOfBirth);

  const error = (field: string) => fieldErrors[field]?.[0];
  const permissions = [
    { label: "Manage their account info", checked: canManageAccountInfo, set: setCanManageAccountInfo },
    { label: "Upload documents on their behalf", checked: canUploadDocuments, set: setCanUploadDocuments },
    { label: "Make payments on their behalf", checked: canMakePayments, set: setCanMakePayments },
    { label: "Respond to verification requests for them", checked: canRespondToVerification, set: setCanRespondToVerification },
  ];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="First name" htmlFor="member-first-name" error={error("first_name")}>
          <input
            {...fieldA11y("member-first-name", error("first_name"))}
            autoComplete="off"
            value={firstName}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setFirstName(event.target.value)}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Last name" htmlFor="member-last-name" error={error("last_name")}>
          <input
            {...fieldA11y("member-last-name", error("last_name"))}
            autoComplete="off"
            value={lastName}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setLastName(event.target.value)}
            className={INPUT_CLASS}
          />
        </Field>
      </div>

      <div className="flex flex-col gap-3">
        <Field
          label="Date of birth"
          htmlFor="member-date-of-birth"
          error={dateOfBirthError}
          hint={isMinor ? "Under-18s can't have a login. Add them as a dependent instead." : undefined}
        >
          <DateOfBirthInput
            {...fieldA11y("member-date-of-birth", dateOfBirthError, isMinor)}
            required
            value={dateOfBirth}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setDateOfBirth(event.target.value)}
            className={INPUT_CLASS}
          />
        </Field>
        {isMinor && (
          <div>
            <Button
              variant="secondary"
              onClick={() => onSwitchToDependent({ first_name: firstName, last_name: lastName, date_of_birth: dateOfBirth })}
            >
              Add {firstName.trim() || "them"} as a dependent
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Email" htmlFor="member-email" error={error("email")}>
          <input
            {...fieldA11y("member-email", error("email"))}
            type="email"
            required
            autoComplete="off"
            value={email}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value)}
            className={INPUT_CLASS}
          />
        </Field>
        <Field
          label="Password"
          htmlFor="member-password"
          error={error("password")}
          hint="They can change this themselves after logging in for the first time."
        >
          <input
            {...fieldA11y("member-password", error("password"), true)}
            type="password"
            required
            autoComplete="new-password"
            value={password}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value)}
            className={INPUT_CLASS}
          />
        </Field>
      </div>

      <fieldset className="flex flex-col gap-3 rounded-[4px] border border-line bg-canvas p-4">
        <legend className="px-1 text-sm font-medium text-ink">What you can do for them</legend>
        {permissions.map(({ label, checked, set }) => (
          <label key={label} className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={checked}
              onChange={(event: ChangeEvent<HTMLInputElement>) => set(event.target.checked)}
              className={CHECKBOX_CLASS}
            />
            {label}
          </label>
        ))}
      </fieldset>

      <div className="flex flex-col gap-2">
        <label className="flex items-start gap-3 text-sm font-medium text-ink">
          <input
            type="checkbox"
            required
            checked={confirmsAdult}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setConfirmsAdult(event.target.checked)}
            aria-invalid={error("confirms_adult") ? true : undefined}
            aria-describedby={error("confirms_adult") ? "member-confirms-adult-message" : undefined}
            className={CHECKBOX_CLASS}
          />
          I confirm this person is 18 or older
        </label>
        {error("confirms_adult") && (
          <p id="member-confirms-adult-message" className="text-xs text-tone-red">
            {error("confirms_adult")}
          </p>
        )}
      </div>

      <FormError message={formError} />

      <div>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Adding…" : "Add family member"}
        </Button>
      </div>
    </form>
  );
}
